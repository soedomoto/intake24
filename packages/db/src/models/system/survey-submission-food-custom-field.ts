import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import { BelongsTo, Column, DataType, Scopes, Table, UpdatedAt } from 'sequelize-typescript';

import { SurveySubmissionFood } from '.';
import BaseModel from '../model';

@Scopes(() => ({
  food: { include: [{ model: SurveySubmissionFood }] },
}))
@Table({
  modelName: 'SurveySubmissionFoodCustomField',
  tableName: 'survey_submission_food_custom_fields',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class SurveySubmissionFoodCustomField extends BaseModel<
  InferAttributes<SurveySubmissionFoodCustomField>,
  InferCreationAttributes<SurveySubmissionFoodCustomField>
> {
  @Column({
    primaryKey: true,
    type: DataType.UUID,
  })
  declare id: string;

  @Column({
    allowNull: false,
    type: DataType.UUID,
    unique: 'survey_submission_food_custom_fields_unique',
  })
  declare foodId: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(64),
    unique: 'survey_submission_food_custom_fields_unique',
  })
  declare name: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(2048),
  })
  declare value: string;

  @Column({
    allowNull: true,
    type: DataType.UUID,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare version: CreationOptional<string>;

  @UpdatedAt
  declare readonly updatedAt: CreationOptional<Date>;

  @BelongsTo(() => SurveySubmissionFood, 'foodId')
  declare food?: NonAttribute<SurveySubmissionFood>;
}

export type SurveySubmissionFoodCustomFieldAttributes = Attributes<SurveySubmissionFoodCustomField>;
export type SurveySubmissionFoodCustomFieldCreationAttributes =
  CreationAttributes<SurveySubmissionFoodCustomField>;
