import { BadRequestException } from '@nestjs/common';
import { ParseObjectIdPipe } from './parse-object-id.pipe';

describe('ParseObjectIdPipe', () => {
  it('passes through a valid ObjectId', () => {
    const id = '507f1f77bcf86cd799439011';

    expect(new ParseObjectIdPipe().transform(id)).toBe(id);
  });

  it.each(['invalid', '507f1f77bcf86cd79943901', '507f1f77bcf86cd79943901z'])(
    'rejects invalid id %s',
    (id) => {
      expect(() => new ParseObjectIdPipe().transform(id)).toThrow(
        new BadRequestException('Invalid id'),
      );
    },
  );
});
