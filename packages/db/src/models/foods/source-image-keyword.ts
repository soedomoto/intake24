import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import { BelongsTo, Column, DataType, Scopes, Table } from 'sequelize-typescript';

import { SourceImage } from '.';
import BaseModel from '../model';

@Scopes(() => ({
  sourceImage: { include: [{ model: SourceImage }] },
}))
@Table({
  modelName: 'SourceImageKeyword',
  tableName: 'source_image_keywords',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class SourceImageKeyword extends BaseModel<
  InferAttributes<SourceImageKeyword>,
  InferCreationAttributes<SourceImageKeyword>
> {
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  declare sourceImageId: string;

  @Column({
    allowNull: true,
    type: DataType.DATE,
  })
  declare updatedAt?: CreationOptional<Date>;

  @Column({
    allowNull: true,
    type: DataType.UUID,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare version?: CreationOptional<string>;

  @Column({
    allowNull: false,
    type: DataType.STRING(512),
  })
  declare keyword: string;

  @BelongsTo(() => SourceImage, 'sourceImageId')
  declare sourceImage?: NonAttribute<SourceImage>;
}

export type SourceImageKeywordAttributes = Attributes<SourceImageKeyword>;
export type SourceImageKeywordCreationAttributes = CreationAttributes<SourceImageKeyword>;
