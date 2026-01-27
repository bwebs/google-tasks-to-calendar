const moment = require('moment');

function parseTaskMetadata(task) {
    const notes = task.notes || '';
    let priority = 'Low';
    let duration = 60; // default 1 hour in minutes

    const priorityMatch = notes.match(/Priority:\s*(Low|Medium|High|Critical)/i);
    if (priorityMatch) {
        priority = priorityMatch[1];
    }

    const timeMatch = notes.match(/Est Time:\s*(\d+(\.\d+)?)\s*(h|m)/i);
    if (timeMatch) {
        const val = parseFloat(timeMatch[1]);
        const unit = timeMatch[3].toLowerCase();
        if (unit === 'h') {
            duration = val * 60;
        } else {
            duration = val;
        }
    }

    return {
        ...task,
        priority,
        duration,
        priorityLevel: getPriorityLevel(priority)
    };
}

function getPriorityLevel(p) {
    switch (p.toLowerCase()) {
        case 'critical': return 4;
        case 'high': return 3;
        case 'medium': return 2;
        default: return 1;
    }
}

function findTimeSlots(existingEvents, tasks, workStartTime, workEndTime) {
    // Sort tasks by priority (descending)
    const sortedTasks = tasks
        .map(parseTaskMetadata)
        .sort((a, b) => b.priorityLevel - a.priorityLevel);

    // Normalize events to simplified ranges
    const busySlots = existingEvents.map(e => ({
        start: moment(e.start.dateTime || e.start.date),
        end: moment(e.end.dateTime || e.end.date)
    })).sort((a, b) => a.start.valueOf() - b.start.valueOf());

    const schedule = [];
    let currentTime = moment(workStartTime);
    const endTime = moment(workEndTime);

    for (const task of sortedTasks) {
        let scheduled = false;

        // Try to fit the task in available slots
        while (currentTime.clone().add(task.duration, 'minutes').isSameOrBefore(endTime)) {
            const proposedStart = currentTime.clone();
            const proposedEnd = currentTime.clone().add(task.duration, 'minutes');

            // Check overlap
            // [proposedStart, proposedEnd) vs [slot.start, slot.end)
            // Overlap if proposedStart < slot.end AND proposedEnd > slot.start
            const isBlocked = busySlots.some(slot =>
                (proposedStart.isBefore(slot.end) && proposedEnd.isAfter(slot.start))
            );

            if (!isBlocked) {
                schedule.push({
                    task,
                    start: proposedStart.toISOString(),
                    end: proposedEnd.toISOString()
                });
                // Add to busy slots so next task respects it
                busySlots.push({ start: proposedStart, end: proposedEnd });
                busySlots.sort((a, b) => a.start.valueOf() - b.start.valueOf()); // Keep sorted

                // Move current time to end of this task
                currentTime = proposedEnd;
                scheduled = true;
                break;
            } else {
                // Move current time to end of the blocking slot
                const blockingSlot = busySlots.find(slot =>
                     (proposedStart.isBefore(slot.end) && proposedEnd.isAfter(slot.start))
                );
                if (blockingSlot) {
                    currentTime = blockingSlot.end.clone();
                } else {
                    // Should not happen if logic is correct, but safe fallback
                    currentTime.add(15, 'minutes');
                }
            }
        }
    }

    return schedule;
}

module.exports = {
    parseTaskMetadata,
    findTimeSlots
};
