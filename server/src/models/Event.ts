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
import { EVENT_STATUSES, type EventStatus } from '../types/index.js';
import type { User } from './User.js';

export class Event extends Model<InferAttributes<Event>, InferCreationAttributes<Event>> {
  declare id: CreationOptional<number>;
  declare organizerId: ForeignKey<User['id']>;
  declare title: string;
  declare description: string;
  // the absolute instant - timezone is only used to show it the way the organizer entered it
  declare startsAt: Date;
  declare timezone: string;
  declare venue: string;
  declare capacity: number;
  declare status: CreationOptional<EventStatus>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare organizer?: NonAttribute<User>;
}

Event.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.TEXT, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    startsAt: { type: DataTypes.DATE, allowNull: false },
    timezone: { type: DataTypes.TEXT, allowNull: false },
    venue: { type: DataTypes.TEXT, allowNull: false },
    capacity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    status: { type: DataTypes.ENUM(...EVENT_STATUSES), allowNull: false, defaultValue: 'draft' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'events',
    underscored: true,
    indexes: [
      { name: 'events_listing_idx', fields: ['status', 'starts_at'] },
      { name: 'events_organizer_idx', fields: ['organizer_id'] },
    ],
  },
);
