import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';

import { AssistantKeys } from '@/assistant/AssistantKeys';
import { getAssistantKeys } from '@/assistant/data';
import { getPasskeys } from '@/auth/passkey-data';
import { Passkeys } from '@/auth/Passkeys';
import { authErrors } from '@/auth/text';
import { canWriteContent } from '@/content/roles';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { getCensusOptions } from '@/onboarding/census/data';
import { sortOptions } from '@/onboarding/census/format';
import { OptionsEditor, type OptionsEditorText } from '@/onboarding/census/OptionsEditor';
import * as census from '@/onboarding/census/styles';
import { getArrivalChannels, getSettings, getTelegramLink } from '@/onboarding/data';
import { formatInstantDay } from '@/onboarding/format';
import { MailingSettingsForm } from '@/onboarding/mailings/MailingSettings';
import { SettingsForm } from '@/onboarding/settings/SettingsForm';
import { usesTelegramBot } from '@/onboarding/settings/telegram-access';
import { TelegramLink } from '@/onboarding/settings/TelegramLink';
import * as onboarding from '@/onboarding/styles';
import { canOnboard, isAdmin, onboardingErrors } from '@/onboarding/text';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('settings.title') };

/**
 * Ajustes: everyone adds or removes their own passkeys (PLAN D22); onboarding staff link (or unlink) their Telegram account to the bot, which is theirs alone (ADR-0004); who writes the site's pages connects their writing assistant (ADR-0008);
 * onboarding staff and admins see the onboarding settings and "Llegó por"'s list (PLAN M5), which admins change;
 * everyone sees the census's lists, which admins edit.
 */
const SettingsPage = async () => {
  const me = await requireStaff();
  const admin = isAdmin(me);
  const onboarder = canOnboard(me);
  const botUser = usesTelegramBot(me.staff.roles);
  const [passkeys, telegram, assistant, settings, options, arrivals] = await Promise.all([
    getPasskeys(),
    botUser ? getTelegramLink() : Promise.resolve(undefined),
    canWriteContent(me) ? getAssistantKeys() : Promise.resolve(undefined),
    onboarder ? getSettings() : Promise.resolve(undefined),
    getCensusOptions(),
    onboarder ? getArrivalChannels() : Promise.resolve(undefined),
  ]);
  const errors = onboardingErrors(t);
  const raw = (key: Parameters<typeof t.raw>[0]) => String(t.raw(key));
  const optionsText: OptionsEditorText = {
    none: t('settings.optionsNone'),
    inactive: t('settings.optionInactive'),
    add: t('settings.addOption'),
    newOption: t('settings.newOption'),
    added: t('settings.optionAdded'),
    rename: t('settings.rename'),
    renameFor: raw('settings.renameFor'),
    renameLabel: raw('settings.renameLabel'),
    save: t('settings.saveOption'),
    cancel: t('person.cancel'),
    renamed: t('settings.renamed'),
    up: t('settings.optionUp'),
    down: t('settings.optionDown'),
    moveUp: raw('settings.moveUp'),
    moveDown: raw('settings.moveDown'),
    moved: t('settings.moved'),
    off: t('settings.optionOff'),
    on: t('settings.optionOn'),
    deactivate: raw('settings.deactivate'),
    reactivate: raw('settings.reactivate'),
    deactivated: t('settings.deactivated'),
    reactivated: t('settings.reactivated'),
    missing: t('settings.optionMissing'),
    errors,
  };
  const lists = [
    { kind: 'skill', id: 'habilidades', title: t('settings.skills') },
    { kind: 'interest', id: 'areas', title: t('settings.interests') },
  ] as const;

  return (
    <AppShell me={me}>
      <h1 className={styles.h1}>{t('settings.title')}</h1>
      <p className={styles.text}>{t('settings.intro')}</p>
      <Announcer>
        <section className={onboarding.section} aria-labelledby="llaves">
          <h2 id="llaves" className={styles.h3}>
            {t('passkeys.title')}
          </h2>
          <p className={styles.hint}>{t('passkeys.intro')}</p>
          {isUnavailable(passkeys) ? (
            <p className={styles.notice}>{t('web.unavailable.body')}</p>
          ) : (
            <Passkeys
              passkeys={passkeys}
              dates={Object.fromEntries(
                passkeys.flatMap((passkey) =>
                  passkey.createdAt === null
                    ? []
                    : [[passkey.id, formatInstantDay(passkey.createdAt)]],
                ),
              )}
              text={{
                listLabel: t('passkeys.listLabel'),
                none: t('passkeys.none'),
                unnamed: t('passkeys.unnamed'),
                addedOn: raw('passkeys.addedOn'),
                keptIn: raw('passkeys.keptIn'),
                synced: t('passkeys.synced'),
                name: t('passkeys.name'),
                nameHint: t('passkeys.nameHint'),
                add: t('passkeys.add'),
                added: t('passkeys.added'),
                remove: t('passkeys.remove'),
                removeLabel: raw('passkeys.removeLabel'),
                confirmRemove: t('passkeys.confirmRemove'),
                removed: t('passkeys.removed'),
                confirm: t('team.confirm'),
                cancel: t('person.cancel'),
                restart: t('auth.challenge.restart'),
                errors: authErrors(t),
                writeErrors: errors,
              }}
            />
          )}
        </section>
        <section className={onboarding.section} aria-labelledby="telegram">
          <h2 id="telegram" className={styles.h3}>
            {t('telegramLink.title')}
          </h2>
          <p className={styles.hint}>{t('telegramLink.intro')}</p>
          {telegram === undefined ? (
            <p className={styles.notice}>{t('telegramLink.onboardingOnly')}</p>
          ) : isUnavailable(telegram) ? (
            <p className={styles.notice}>{t('web.unavailable.body')}</p>
          ) : !telegram.configured ? (
            <p className={styles.notice}>{t('telegramLink.notConfigured')}</p>
          ) : (
            <>
              <p>
                {telegram.linked
                  ? t('telegramLink.linked', { bot: telegram.botUsername ?? '' })
                  : t('telegramLink.notLinked')}
              </p>
              <TelegramLink
                linked={telegram.linked}
                text={{
                  connect: t('telegramLink.connect'),
                  opened: t('telegramLink.opened'),
                  openAgain: t('telegramLink.openAgain'),
                  refresh: t('telegramLink.refresh'),
                  disconnect: t('telegramLink.disconnect'),
                  confirmDisconnect: t('telegramLink.confirmDisconnect'),
                  disconnected: t('telegramLink.disconnected'),
                  confirm: t('team.confirm'),
                  cancel: t('person.cancel'),
                  errors,
                }}
              />
            </>
          )}
        </section>
        {assistant === undefined ? null : (
          <section className={onboarding.section} aria-labelledby="asistente">
            <h2 id="asistente" className={styles.h3}>
              {t('assistantKeys.title')}
            </h2>
            <p className={styles.hint}>{t('assistantKeys.intro')}</p>
            {isUnavailable(assistant) ? (
              <p className={styles.notice}>{t('web.unavailable.body')}</p>
            ) : (
              <AssistantKeys
                keys={assistant}
                details={Object.fromEntries(
                  assistant.map((key) => [
                    key.id,
                    [
                      fill(raw('assistantKeys.addedOn'), { date: formatInstantDay(key.createdAt) }),
                      key.lastUsedAt === null
                        ? t('assistantKeys.unused')
                        : fill(raw('assistantKeys.usedOn'), {
                            date: formatInstantDay(key.lastUsedAt),
                          }),
                      fill(
                        raw(key.expired ? 'assistantKeys.expiredOn' : 'assistantKeys.expiresOn'),
                        { date: formatInstantDay(key.expiresAt) },
                      ),
                    ].join(' · '),
                  ]),
                )}
                text={{
                  listLabel: t('assistantKeys.listLabel'),
                  none: t('assistantKeys.none'),
                  name: t('assistantKeys.name'),
                  nameHint: t('assistantKeys.nameHint'),
                  add: t('assistantKeys.add'),
                  copyNow: t('assistantKeys.copyNow'),
                  keepSafe: t('assistantKeys.keepSafe'),
                  key: t('assistantKeys.key'),
                  copyKey: t('assistantKeys.copyKey'),
                  command: t('assistantKeys.command'),
                  copyCommand: t('assistantKeys.copyCommand'),
                  others: raw('assistantKeys.others'),
                  close: t('assistantKeys.close'),
                  copied: t('assistantKeys.copied'),
                  copyFailed: t('assistantKeys.copyFailed'),
                  revoke: t('assistantKeys.revoke'),
                  revokeLabel: raw('assistantKeys.revokeLabel'),
                  confirmRevoke: t('assistantKeys.confirmRevoke'),
                  revoked: t('assistantKeys.revoked'),
                  confirm: t('team.confirm'),
                  cancel: t('person.cancel'),
                  errors: { ...errors, tooManyKeys: t('assistantKeys.tooMany') },
                }}
              />
            )}
          </section>
        )}
        {settings === undefined ? null : (
          <section className={onboarding.section} aria-labelledby="onboarding">
            <h2 id="onboarding" className={styles.h3}>
              {t('settings.rules')}
            </h2>
            <p className={styles.hint}>{t('settings.rulesIntro')}</p>
            {isUnavailable(settings) ? (
              <p className={styles.notice}>{t('web.unavailable.body')}</p>
            ) : admin ? (
              <SettingsForm
                settings={settings}
                text={{
                  followUpDays: t('settings.followUpDays'),
                  unresponsiveAttempts: t('settings.unresponsiveAttempts'),
                  unresponsiveDays: t('settings.unresponsiveDays'),
                  unassignedAlertHours: t('settings.unassignedAlertHours'),
                  matchThreshold: t('settings.matchThreshold'),
                  matchThresholdHint: t('settings.matchThresholdHint'),
                  teamPostDays: t('settings.teamPostDays'),
                  teamPostDaysHint: t('settings.teamPostDaysHint'),
                  communityChats: t('settings.communityChats'),
                  communityChatsHint: t('settings.communityChatsHint'),
                  save: t('settings.save'),
                  saved: t('settings.saved'),
                  errors,
                }}
              />
            ) : (
              <>
                <dl className={styles.facts}>
                  <dt>{t('settings.followUpDays')}</dt>
                  <dd>{settings.followUpDays}</dd>
                  <dt>{t('settings.unresponsiveAttempts')}</dt>
                  <dd>{settings.unresponsiveAttempts}</dd>
                  <dt>{t('settings.unresponsiveDays')}</dt>
                  <dd>{settings.unresponsiveDays}</dd>
                  <dt>{t('settings.unassignedAlertHours')}</dt>
                  <dd>{settings.unassignedAlertHours}</dd>
                  <dt>{t('settings.matchThreshold')}</dt>
                  <dd>{settings.matchThreshold}</dd>
                  <dt>{t('settings.teamPostDays')}</dt>
                  <dd>{settings.teamPostDays}</dd>
                  <dt>{t('settings.communityChats')}</dt>
                  <dd>{settings.communityChats.join(', ') || '—'}</dd>
                </dl>
                <p className={styles.hint}>{t('settings.readOnly')}</p>
              </>
            )}
          </section>
        )}
        {admin && settings !== undefined && !isUnavailable(settings) ? (
          <section className={onboarding.section} aria-labelledby="correos">
            <h2 id="correos" className={styles.h3}>
              {t('settings.mailing.title')}
            </h2>
            <p className={styles.hint}>{t('settings.mailing.intro')}</p>
            <MailingSettingsForm
              replyTo={settings.mailingReplyTo}
              text={{
                replyTo: t('settings.mailing.replyTo'),
                replyToHint: t('settings.mailing.replyToHint'),
                save: t('settings.mailing.save'),
                saved: t('settings.mailing.saved'),
                errors,
              }}
            />
          </section>
        ) : null}
        {arrivals === undefined ? null : (
          <section className={onboarding.section} aria-labelledby="llegadas">
            <h2 id="llegadas" className={styles.h3}>
              {t('settings.arrivals')}
            </h2>
            <p className={styles.hint}>{t('settings.arrivalsIntro')}</p>
            {isUnavailable(arrivals) ? (
              <p className={styles.notice}>{t('settings.arrivalsUnavailable')}</p>
            ) : admin ? (
              <OptionsEditor kind="arrival" options={arrivals} text={optionsText} />
            ) : (
              <>
                <ul className={census.bullets}>
                  {sortOptions(arrivals).map((channel) => (
                    <li key={channel.id}>
                      {channel.label}
                      {channel.active ? '' : ` ${t('settings.optionInactive')}`}
                    </li>
                  ))}
                </ul>
                <p className={styles.hint}>{t('settings.optionsReadOnly')}</p>
              </>
            )}
          </section>
        )}
        <section className={onboarding.section} aria-labelledby="listas-censo">
          <h2 id="listas-censo" className={styles.h3}>
            {t('settings.censusOptions')}
          </h2>
          <p className={styles.hint}>{t('settings.censusOptionsIntro')}</p>
          {isUnavailable(options) ? (
            <p className={styles.notice}>{t('web.unavailable.body')}</p>
          ) : (
            <>
              {lists.map(({ kind, id, title }) => {
                const list = options.filter((option) => option.kind === kind);
                return (
                  <section key={kind} aria-labelledby={id}>
                    <h3 id={id} className={styles.h3}>
                      {title}
                    </h3>
                    {admin ? (
                      <OptionsEditor kind={kind} options={list} text={optionsText} />
                    ) : list.length === 0 ? (
                      <p className={styles.hint}>{t('settings.optionsNone')}</p>
                    ) : (
                      <ul className={census.bullets}>
                        {sortOptions(list).map((option) => (
                          <li key={option.id}>
                            {option.label}
                            {option.active ? '' : ` ${t('settings.optionInactive')}`}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })}
              {admin ? null : <p className={styles.hint}>{t('settings.optionsReadOnly')}</p>}
            </>
          )}
        </section>
      </Announcer>
    </AppShell>
  );
};

export default SettingsPage;
