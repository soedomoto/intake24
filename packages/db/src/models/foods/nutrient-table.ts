import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import type { NutrientTableRecordCreationAttributes } from './nutrient-table-record';

import { literal } from 'sequelize';
import { Column, DataType, HasMany, HasOne, Scopes, Table } from 'sequelize-typescript';
import {
  NutrientTableCsvMapping,
  NutrientTableCsvMappingField,
  NutrientTableCsvMappingNutrient,
  NutrientTableRecord,
} from '.';
import BaseModel from '../model';

@Scopes(() => ({
  list: { order: [['id', 'ASC']] },
}))
@Table({
  modelName: 'NutrientTable',
  tableName: 'nutrient_tables',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class NutrientTable extends BaseModel<
  InferAttributes<NutrientTable>,
  InferCreationAttributes<NutrientTable> & {
    records?: NutrientTableRecordCreationAttributes[];
  }
> {
  @Column({
    allowNull: false,
    primaryKey: true,
    type: DataType.STRING(32),
  })
  declare id: CreationOptional<string>;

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
  declare description: string;

  // @Column({
  //   type: DataType.BOOLEAN,
  // })
  // declare isHidden?: CreationOptional<boolean>;

  // @Column({
  //   type: DataType.BIGINT,
  // })
  // declare csvMappingId?: CreationOptional<number>;

  @HasMany(() => NutrientTableRecord, 'nutrientTableId')
  records?: NonAttribute<NutrientTableRecord[]>;

  @HasOne(() => NutrientTableCsvMapping, 'nutrientTableId')
  csvMapping?: NonAttribute<NutrientTableCsvMapping>;

  @HasMany(() => NutrientTableCsvMappingField, 'nutrientTableId')
  csvMappingFields?: NonAttribute<NutrientTableCsvMappingField[]>;

  @HasMany(() => NutrientTableCsvMappingNutrient, 'nutrientTableId')
  csvMappingNutrients?: NonAttribute<NutrientTableCsvMappingNutrient[]>;

  @Column({
    allowNull: false,
    type: DataType.DATE,
    defaultValue: literal('CURRENT_TIMESTAMP'),
  })
  declare updatedAt?: CreationOptional<Date>;
}

export type NutrientTableAttributes = Attributes<NutrientTable>;
export type NutrientTableCreationAttributes = CreationAttributes<NutrientTable>;
