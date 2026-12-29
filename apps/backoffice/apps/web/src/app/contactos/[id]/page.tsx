import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { isUnavailable } from '@/data';
import { isForbidden } from '@/onboarding/data';
import { formatInstant, formatInstantDay } from '@/onboarding/format';
import * as onboarding from '@/onboarding/styles';
import { contactFormText, eraseText, noteText, shareText } from '@/outreach/contact-text';
import { ContactEditor } from '@/outreach/ContactForm';
import { ContactFlags, RelationshipTag } from '@/outreach/ContactItem';
import { EraseContact, NoteForm } from '@/outreach/ContactPanels';
import { getContact, getMatches, getOrganisations } from '@/outreach/data';
import { EntryWhen } from '@/outreach/EntryWhen';
import { contactLabel, contactName, isWebLink, placeAndRole } from '@/outreach/format';
import { OutreachForbidden, OutreachOnly, Unavailable } from '@/outreach/OutreachOnly';
import { PrivateMark } from '@/outreach/PrivateMark';
import * as outreach from '@/outreach/styles';
import {
  canOutreach,
  isAdmin,
  kindNames,
  outreachOwners,
  statusNames,
  summaryWords,
} from '@/outreach/text';
import { byHappened, describeContactEvent } from '@/outreach/timeline';
import { SharePanel } from '@/outreach/Visibility';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { SocialProfile } from '@/socials/SocialProfile';
import { networkNames } from '@/socials/text';
import { getTeam } from '@/team/data';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();
const networks = networkNames(t);

export const metadata: Metadata = { title: t('contacts.title') };

/**
 * A contact (outreach spec §1): who they are and how to write to them (the only page that shows their emails and
 * phones), the campaigns they're in, and their timeline with notes. Admins can erase their data. An erased contact is
 * shown as such, read only.
 */
const ContactPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const me = await requireStaff();
  if (!canOutreach(me)) {
    return (
      <AppShell me={me}>
        <OutreachOnly />
      </AppShell>
    );
  }
  const { id } = await params;
  const [page, team, organisations] = await Promise.all([
    getContact(id),
    getTeam(),
    getOrganisations({ q: '', kind: '', visibility: '' }),
  ]);
  if (isForbidden(page) || isUnavailable(page)) {
    return (
      <AppShell me={me}>{isForbidden(page) ? <OutreachForbidden /> : <Unavailable />}</AppShell>
    );
  }

  const { contact, targets, timeline } = page;
  // One's private contact: the team's that may be the same person, to merge it into when sharing (PLAN M5, step 6).
  const found = contact.private && !contact.anonymised ? await getMatches(contact.id) : [];
  const matches = isUnavailable(found) ? [] : found;
  const words = summaryWords(t);
  const members = isUnavailable(team) ? [] : team.staff;
  const owners = outreachOwners(members);
  const statuses = statusNames(t);
  const readOnly = contact.anonymised;
  const name = contactName(contact, words);
  const staffName = (userId: string) =>
    members.find((member) => member.userId === userId)?.displayName;
  const campaignName = (campaignId: string) =>
    targets.find((target) => target.campaign.id === campaignId)?.campaign.name;
  const organisationChoices = isUnavailable(organisations)
    ? []
    : organisations.map(({ id: organisationId, name: organisationName }) => ({
        id: organisationId,
        name: organisationName,
      }));
  const who = (actor: (typeof timeline)[number]['actor']): string =>
    actor === null
      ? t('outreach.events.system')
      : typeof actor === 'string'
        ? (staffName(actor) ?? t('outreach.events.someone'))
        : actor.displayName || (staffName(actor.userId) ?? t('outreach.events.someone'));

  return (
    <AppShell me={me}>
      <Announcer>
        <p>
          <Link className={styles.link} href="/contactos">
            {t('contacts.back')}
          </Link>
        </p>
        {readOnly ? <p className={styles.notice}>{t('contacts.anonymisedNotice')}</p> : null}
        <h1 className={styles.h1}>{name}</h1>
        {placeAndRole(contact) ? <p className={styles.text}>{placeAndRole(contact)}</p> : null}
        <ul className={onboarding.meta}>
          <li>
            <RelationshipTag stage={contact.stage} label={words.stages[contact.stage]} />
          </li>
          {contact.organisation ? (
            <li>
              <Link
                className={styles.link}
                href={`/organizaciones/${encodeURIComponent(contact.organisation.id)}`}
              >
                {contact.organisation.name}
              </Link>{' '}
              ({kindNames(t)[contact.organisation.kind]})
            </li>
          ) : null}
          <li>
            {words.owner}: {contact.owner?.displayName || words.noOwner}
          </li>
        </ul>
        <ContactFlags contact={contact} words={words} />

        <div className={onboarding.personPage}>
          <div>
            <section className={onboarding.section} aria-labelledby="escribirle">
              <h2 id="escribirle" className={styles.h3}>
                {t('contacts.contactDetails')}
              </h2>
              {contact.emails.length +
                contact.phones.length +
                contact.websites.length +
                contact.socials.length >
              0 ? (
                <dl className={styles.facts}>
                  {contact.emails.length > 0 ? (
                    <>
                      <dt>{t('contacts.emails')}</dt>
                      <dd>
                        <ul className={outreach.bullets}>
                          {contact.emails.map((email) => (
                            <li key={email}>{email}</li>
                          ))}
                        </ul>
                      </dd>
                    </>
                  ) : null}
                  {contact.phones.length > 0 ? (
                    <>
                      <dt>{t('contacts.phones')}</dt>
                      <dd>
                        <ul className={outreach.bullets}>
                          {contact.phones.map((phone) => (
                            <li key={phone}>{phone}</li>
                          ))}
                        </ul>
                      </dd>
                    </>
                  ) : null}
                  {contact.websites.length > 0 ? (
                    <>
                      <dt>{t('contacts.websites')}</dt>
                      <dd>
                        <ul className={outreach.bullets}>
                          {contact.websites.map((website) => (
                            <li key={website}>
                              {isWebLink(website) ? (
                                <a
                                  className={styles.link}
                                  href={website}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {website}
                                </a>
                              ) : (
                                website
                              )}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </>
                  ) : null}
                  {contact.socials.length > 0 ? (
                    <>
                      <dt>{t('contacts.socials')}</dt>
                      <dd>
                        <ul className={outreach.bullets}>
                          {contact.socials.map((address) => (
                            <li key={address}>
                              <SocialProfile address={address} networks={networks} />
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </>
                  ) : null}
                </dl>
              ) : (
                <p className={styles.hint}>{t('contacts.noContactDetails')}</p>
              )}
            </section>

            {readOnly ? null : (
              <>
                {contact.private ? (
                  <section className={onboarding.section} aria-labelledby="compartir">
                    <h2 id="compartir" className={styles.h3}>
                      {t('outreach.private.share')}
                    </h2>
                    <SharePanel
                      record={{ kind: 'contact', id: contact.id }}
                      matches={matches.map((match) => ({
                        id: match.id,
                        name: contactLabel(match, words),
                      }))}
                      text={shareText(t, 'contact')}
                    />
                  </section>
                ) : null}
                <section className={onboarding.section} aria-labelledby="nota">
                  <h2 id="nota" className={styles.h3}>
                    {t('contacts.noteTitle')}
                  </h2>
                  <NoteForm
                    on={{ kind: 'contact', id: contact.id, private: contact.private }}
                    text={noteText(t)}
                  />
                </section>
              </>
            )}
          </div>

          <div>
            <section className={onboarding.section} aria-labelledby="datos">
              <h2 id="datos" className={styles.h3}>
                {t('contacts.details')}
              </h2>
              <dl className={styles.facts}>
                {contact.personName ? (
                  <>
                    <dt>{t('contacts.personName')}</dt>
                    <dd>{contact.personName}</dd>
                  </>
                ) : null}
                {contact.role ? (
                  <>
                    <dt>{t('contacts.role')}</dt>
                    <dd>{contact.role}</dd>
                  </>
                ) : null}
                {contact.createdAt ? (
                  <>
                    <dt>{t('contacts.inDirectorySince')}</dt>
                    <dd>{formatInstantDay(contact.createdAt)}</dd>
                  </>
                ) : null}
              </dl>
              {readOnly ? null : (
                <ContactEditor
                  contact={contact}
                  organisations={organisationChoices}
                  owners={owners}
                  text={contactFormText(t)}
                />
              )}
            </section>

            <section className={onboarding.section} aria-labelledby="campanas">
              <h2 id="campanas" className={styles.h3}>
                {t('contacts.campaigns')}
              </h2>
              {targets.length === 0 ? (
                <p className={styles.hint}>{t('contacts.campaignsNone')}</p>
              ) : (
                <ul className={onboarding.personList}>
                  {targets.map((target) => (
                    <li key={target.id}>
                      <Link
                        className={styles.link}
                        href={`/campanas/${encodeURIComponent(target.campaign.id)}`}
                      >
                        {target.campaign.name}
                      </Link>{' '}
                      <span className={onboarding.stage}>{statuses[target.status]}</span>
                      <ul className={onboarding.meta}>
                        {target.sentAt ? (
                          <li>{t('campaigns.sentAt', { date: formatInstant(target.sentAt) })}</li>
                        ) : null}
                        {target.repliedAt ? (
                          <li>
                            {t('campaigns.repliedAt', { date: formatInstant(target.repliedAt) })}
                          </li>
                        ) : null}
                        {target.meetingAt ? (
                          <li>
                            {t('campaigns.meetingAt', { date: formatInstant(target.meetingAt) })}
                          </li>
                        ) : null}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={onboarding.section} aria-labelledby="historia">
              <h2 id="historia" className={styles.h3}>
                {t('contacts.timeline')}
              </h2>
              {timeline.length === 0 ? (
                <p className={styles.hint}>{t('contacts.timelineNone')}</p>
              ) : (
                <ol className={onboarding.timeline} reversed>
                  {[...timeline].sort(byHappened).map((event) => {
                    const described = describeContactEvent(event, {
                      t,
                      staffName,
                      campaignName,
                    });
                    return (
                      <li key={event.id}>
                        <strong>{described.title}</strong>
                        {event.private && !contact.private ? (
                          <PrivateMark label={words.private} />
                        ) : null}
                        <EntryWhen
                          happenedOn={event.happenedOn}
                          at={event.at}
                          who={who(event.actor)}
                          viaBot={event.channel === 'bot'}
                        />
                        {described.detail ? (
                          <p className={onboarding.timelineBody}>{described.detail}</p>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {isAdmin(me) && !readOnly ? (
              <section className={onboarding.section} aria-labelledby="sus-datos">
                <h2 id="sus-datos" className={styles.h3}>
                  {t('contacts.rights')}
                </h2>
                <p className={styles.hint}>{t('contacts.rightsIntro')}</p>
                <EraseContact contactId={contact.id} text={eraseText(t, name)} />
              </section>
            ) : null}
          </div>
        </div>
      </Announcer>
    </AppShell>
  );
};

export default ContactPage;
