import {
  DataTypes,
  Model,
  type CreationOptional,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from 'sequelize';
import { sequelize } from '../db/sequelize.js';
import type { RegistrationStatus } from '../types/index.js';
import type { Event } from './Event.js';
import type { User } from './User.js';

export class Registration extends Model<InferAttributes<Registration>, InferCreationAttributes<Registration>> {
  declare id: CreationOptional<number>;
  declare eventId: ForeignKey<Event['id']>;
  declare userId: ForeignKey<User['id']>;
  declare status: CreationOptional<RegistrationStatus>;
  declare createdAt: CreationOptional<Date>;
  declare canceledAt: CreationOptional<Date | null>;

  declare event?: NonAttribute<Event>;
  declare user?: NonAttribute<User>;
}

Registration.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    status: { type: DataTypes.ENUM('active', 'canceled'), allowNull: false, defaultValue: 'active' },
    createdAt: DataTypes.DATE,
    canceledAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    tableName: 'registrations',
    underscored: true,
    updatedAt: false,
    indexes: [
      // One active registration per attendee per event. Canceled rows are kept
      // as history, so someone can cancel and sign up again later.
      {
        name: 'registrations_one_active',
        unique: true,
        fields: ['event_id', 'user_id'],
        where: { status: 'active' },
      },
      { name: 'registrations_user_idx', fields: ['user_id'] },
    ],
  },
);
