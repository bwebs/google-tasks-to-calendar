const { parseTaskMetadata, findTimeSlots } = require('../schedulerLogic');
const moment = require('moment');

describe('Scheduler Logic', () => {
    describe('parseTaskMetadata', () => {
        test('defaults to Low priority and 60 mins', () => {
            const task = { title: 'Test Task', notes: '' };
            const res = parseTaskMetadata(task);
            expect(res.priority).toBe('Low');
            expect(res.duration).toBe(60);
            expect(res.priorityLevel).toBe(1);
        });

        test('parses Priority: High', () => {
            const task = { title: 'Test Task', notes: 'Some notes\nPriority: High' };
            const res = parseTaskMetadata(task);
            expect(res.priority).toBe('High');
            expect(res.priorityLevel).toBe(3);
        });

        test('parses Est Time: 30m', () => {
            const task = { title: 'Test Task', notes: 'Est Time: 30m' };
            const res = parseTaskMetadata(task);
            expect(res.duration).toBe(30);
        });

        test('parses Est Time: 1.5h', () => {
            const task = { title: 'Test Task', notes: 'Est Time: 1.5h' };
            const res = parseTaskMetadata(task);
            expect(res.duration).toBe(90);
        });
    });

    describe('findTimeSlots', () => {
        const workStart = moment('2023-01-01T09:00:00');
        const workEnd = moment('2023-01-01T17:00:00');

        test('schedules a single task in empty day', () => {
            const tasks = [{ title: 'Task 1', notes: 'Est Time: 1h' }];
            const events = [];

            const plan = findTimeSlots(events, tasks, workStart, workEnd);

            expect(plan).toHaveLength(1);
            expect(plan[0].start).toBe(workStart.toISOString());
            expect(moment(plan[0].end).diff(moment(plan[0].start), 'minutes')).toBe(60);
        });

        test('respects existing events', () => {
            const tasks = [{ title: 'Task 1', notes: 'Est Time: 1h' }];
            const events = [{
                start: { dateTime: workStart.toISOString() }, // 9:00
                end: { dateTime: workStart.clone().add(1, 'hour').toISOString() } // 10:00
            }];

            const plan = findTimeSlots(events, tasks, workStart, workEnd);

            expect(plan).toHaveLength(1);
            // Should start at 10:00
            expect(plan[0].start).toBe(workStart.clone().add(1, 'hour').toISOString());
        });

        test('prioritizes tasks', () => {
            const tasks = [
                { title: 'Low Priority', notes: 'Priority: Low' },
                { title: 'High Priority', notes: 'Priority: High' }
            ];
            const events = [];

            const plan = findTimeSlots(events, tasks, workStart, workEnd);

            expect(plan).toHaveLength(2);
            expect(plan[0].task.title).toBe('High Priority');
            expect(plan[1].task.title).toBe('Low Priority');
        });

        test('skips task if no slot available', () => {
            // Day is full except 30 mins
            const events = [{
                start: { dateTime: workStart.toISOString() },
                end: { dateTime: workEnd.clone().subtract(30, 'minutes').toISOString() }
            }];
            // Task needs 1 hour
            const tasks = [{ title: 'Big Task', notes: 'Est Time: 1h' }];

            const plan = findTimeSlots(events, tasks, workStart, workEnd);

            expect(plan).toHaveLength(0);
        });
    });
});
