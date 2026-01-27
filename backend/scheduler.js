require('dotenv').config();
const { google } = require('googleapis');
const moment = require('moment');
const { findTimeSlots } = require('./schedulerLogic');
const { getClient } = require('./auth');

async function runScheduler() {
    const client = getClient();

    // Check if we have credentials
    if (!client.credentials || !client.credentials.access_token) {
        console.error('Not authenticated. Please login via frontend first.');
        process.exit(1);
    }

    const tasksService = google.tasks({ version: 'v1', auth: client });
    const calendarService = google.calendar({ version: 'v3', auth: client });

    try {
        console.log('Fetching tasks...');
        const taskLists = await tasksService.tasklists.list();
        if (!taskLists.data.items || taskLists.data.items.length === 0) {
            console.log('No task lists found.');
            return;
        }
        const taskListId = taskLists.data.items[0].id;

        const tasksRes = await tasksService.tasks.list({
            tasklist: taskListId,
            showCompleted: false,
            showHidden: false,
        });

        const tasks = tasksRes.data.items || [];
        if (tasks.length === 0) {
            console.log('No tasks found to schedule.');
            return;
        }

        console.log(`Found ${tasks.length} tasks.`);

        // Define Work Window: Today 9am - 5pm
        const now = moment();
        let workStart = moment().startOf('day').hour(9);
        const workEnd = moment().startOf('day').hour(17);

        if (now.isAfter(workStart)) {
            workStart = now.clone().add(5, 'minutes'); // Give a buffer
        }

        if (workStart.isAfter(workEnd)) {
            console.log('Work day is over. Scheduling for tomorrow? (Not implemented)');
            return;
        }

        // Fetch Calendar Events
        console.log('Fetching calendar events...');
        const eventsRes = await calendarService.events.list({
            calendarId: 'primary',
            timeMin: workStart.toISOString(),
            timeMax: workEnd.toISOString(),
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = eventsRes.data.items || [];

        console.log(`Found ${events.length} existing events.`);

        // Calculate Schedule
        const plan = findTimeSlots(events, tasks, workStart, workEnd);

        if (plan.length === 0) {
            console.log('Could not find slots for any tasks.');
            return;
        }

        console.log(`Scheduled ${plan.length} tasks.`);

        // Create Events
        for (const item of plan) {
            console.log(`Scheduling "${item.task.title}" from ${moment(item.start).format('HH:mm')} to ${moment(item.end).format('HH:mm')}`);

            await calendarService.events.insert({
                calendarId: 'primary',
                requestBody: {
                    summary: `[Task] ${item.task.title}`,
                    description: item.task.notes,
                    start: { dateTime: item.start },
                    end: { dateTime: item.end },
                    colorId: '11' // Red-ish
                }
            });
        }

        console.log('Scheduling complete.');

    } catch (error) {
        console.error('Error running scheduler:', error);
    }
}

if (require.main === module) {
    runScheduler();
}

module.exports = runScheduler;
