import { beforeEach, describe, expect, it } from 'vitest';

import {
  forgetPicture,
  forgetPicturesBut,
  keepPicture,
  KEPT_BYTES,
  keptPicture,
} from './kept-pictures';

const file = (bytes = 1) => new ArrayBuffer(bytes);
const have = (...paths: string[]) => paths.filter((path) => keptPicture(path) !== undefined);

describe('the copies of the pictures', () => {
  beforeEach(() => forgetPicturesBut([]));

  it('weigh so much at most, the ones asked for longest ago going first', () => {
    const third = Math.floor(KEPT_BYTES / 3);
    for (const path of ['/a/1', '/b/1', '/c/1']) {
      keepPicture(path, file(third));
    }
    expect(have('/a/1', '/b/1', '/c/1')).toEqual(['/a/1', '/b/1', '/c/1']);
    keepPicture('/a/1', file(third));
    keepPicture('/d/1', file(third));
    expect(have('/a/1', '/b/1', '/c/1', '/d/1')).toEqual(['/a/1', '/c/1', '/d/1']);
  });

  it('go in every width, and those of no other picture', () => {
    for (const path of ['/a/480', '/a/960', '/ab/480']) {
      keepPicture(path, file());
    }
    forgetPicture('/a/480');
    expect(have('/a/480', '/a/960', '/ab/480')).toEqual(['/ab/480']);
  });
});
