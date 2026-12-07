import { Event } from './Event.js';
import { Registration } from './Registration.js';
import { User } from './User.js';

User.hasMany(Event, { as: 'events', foreignKey: { name: 'organizerId', allowNull: false } });
Event.belongsTo(User, { as: 'organizer', foreignKey: { name: 'organizerId', allowNull: false } });

Event.hasMany(Registration, { as: 'registrations', foreignKey: { name: 'eventId', allowNull: false }, onDelete: 'CASCADE' });
Registration.belongsTo(Event, { as: 'event', foreignKey: { name: 'eventId', allowNull: false }, onDelete: 'CASCADE' });

User.hasMany(Registration, { as: 'registrations', foreignKey: { name: 'userId', allowNull: false } });
Registration.belongsTo(User, { as: 'user', foreignKey: { name: 'userId', allowNull: false } });

export { Event, Registration, User };
