import { describe, expect, it } from 'vitest';

import { isPublicAddress } from './public-address.js';

describe('isPublicAddress (content spec §3c)', () => {
  it('takes the internet’s addresses', () => {
    for (const address of [
      '1.1.1.1',
      '142.250.200.14',
      '2606:4700:4700::1111',
      '2a00:1450::200e',
    ]) {
      expect(isPublicAddress(address), address).toBe(true);
    }
  });

  it('takes none of this machine’s, its network’s or the cluster’s, nor one that stands for them', () => {
    for (const address of [
      '0.0.0.0',
      '127.0.0.1',
      '10.0.0.1',
      '100.64.0.1',
      '169.254.169.254',
      '172.16.0.1',
      '172.31.255.255',
      '192.168.1.1',
      '224.0.0.1',
      '255.255.255.255',
      '::',
      '::1',
      '::ffff:127.0.0.1',
      '::ffff:1.1.1.1',
      '64:ff9b::7f00:1',
      'fc00::1',
      'fe80::1',
      'ff02::1',
      '2002:7f00:1::',
      '2001:db8::1',
      'example.org',
      '',
    ]) {
      expect(isPublicAddress(address), address).toBe(false);
    }
  });
});
