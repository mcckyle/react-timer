//File name: formatDuration.jsx
//Author: Kyle McColgan
//Date: 29 December 2026
//Description: This file contains a custom time formatting helpers built for the timer React project.

function getTotalSeconds(ms)
{
    return Number.isFinite(ms) ? Math.max(0, Math.floor(ms / 1000)) : 0;
}

function pad(value)
{
    return String(value).padStart(2, "0");
}

export function splitDuration(ms)
{
    const totalSeconds = getTotalSeconds(ms);

    return {
        hours: Math.floor(totalSeconds / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
    };
}

export function formatDuration(ms)
{
    const { hours, minutes, seconds } = splitDuration(ms);

    if (hours > 0)
    {
        return `${hours}:${pad(minutes)}:${pad(seconds)}`;
    }
    if (minutes > 0)
    {
        return `${minutes}:${pad(seconds)}`;
    }

    return String(seconds);
}

export function formatTime(date)
{
    return date.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
    });
}

export function toValidDate(value)
{
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}
