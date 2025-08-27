import Event from "../models/event.model.js";
import { Site } from "../models/site.model.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { redisClient } from "../db/redis.js";

// Track a new event
const trackEvent = asyncHandler(async (req, res) => {
    const { eventType, message, metadata } = req.body;
    const apiKey = req.apiKey;

    if (!eventType || !message) {
        throw new apiError(400, "Event type and message are required");
    }

    // Get site from API key
    const site = await Site.findOne({ apiKey });
    if (!site) {
        throw new apiError(404, "Invalid API key");
    }

    const eventData = {
        websiteId: site._id,
        eventType,
        message,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        metadata: metadata || {}
    };

    // Save event to database
    const event = await Event.create(eventData);

    // Publish to Redis for real-time updates
    await redisClient.publish("events", JSON.stringify({
        ...event.toObject(),
        siteId: site._id,
        timestamp: new Date()
    }));

    res.status(201).json(
        new apiResponse(201, event, "Event tracked successfully")
    );
});

// Get events for a site
const getSiteEvents = asyncHandler(async (req, res) => {
    const { siteId } = req.params;
    const userId = req.user._id;
    const { page = 1, limit = 50, eventType } = req.query;

    // Verify user owns this site
    const site = await Site.findOne({ _id: siteId, userId });
    if (!site) {
        throw new apiError(404, "Site not found");
    }

    const filter = { websiteId: siteId };
    if (eventType) {
        filter.eventType = eventType;
    }

    const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sort: { createdAt: -1 }
    };

    const events = await Event.find(filter)
        .sort({ createdAt: -1 })
        .skip((options.page - 1) * options.limit)
        .limit(options.limit);

    const total = await Event.countDocuments(filter);

    res.status(200).json(
        new apiResponse(200, {
            events,
            pagination: {
                page: options.page,
                limit: options.limit,
                total,
                pages: Math.ceil(total / options.limit)
            }
        }, "Events retrieved successfully")
    );
});

// Get analytics summary for a site
const getSiteAnalytics = asyncHandler(async (req, res) => {
    const { siteId } = req.params;
    const userId = req.user._id;
    const { days = 30 } = req.query;

    // Verify user owns this site
    const site = await Site.findOne({ _id: siteId, userId });
    if (!site) {
        throw new apiError(404, "Site not found");
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get event counts by type
    const eventCounts = await Event.aggregate([
        {
            $match: {
                websiteId: site._id,
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: "$eventType",
                count: { $sum: 1 }
            }
        }
    ]);

    // Get daily event counts
    const dailyEvents = await Event.aggregate([
        {
            $match: {
                websiteId: site._id,
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m-%d",
                        date: "$createdAt"
                    }
                },
                count: { $sum: 1 }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);

    // Get unique visitors (by IP)
    const uniqueVisitors = await Event.aggregate([
        {
            $match: {
                websiteId: site._id,
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: "$ipAddress"
            }
        },
        {
            $count: "count"
        }
    ]);

    res.status(200).json(
        new apiResponse(200, {
            summary: {
                totalEvents: await Event.countDocuments({ websiteId: site._id, createdAt: { $gte: startDate } }),
                uniqueVisitors: uniqueVisitors[0]?.count || 0,
                eventTypes: eventCounts,
                dailyEvents: dailyEvents
            }
        }, "Analytics retrieved successfully")
    );
});

// Get real-time events (WebSocket compatible)
const getRealtimeEvents = asyncHandler(async (req, res) => {
    const { siteId } = req.params;
    const userId = req.user._id;

    // Verify user owns this site
    const site = await Site.findOne({ _id: siteId, userId });
    if (!site) {
        throw new apiError(404, "Site not found");
    }

    // Get recent events (last 100)
    const events = await Event.find({ websiteId: site._id })
        .sort({ createdAt: -1 })
        .limit(100);

    res.status(200).json(
        new apiResponse(200, events, "Real-time events retrieved successfully")
    );
});

export {
    trackEvent,
    getSiteEvents,
    getSiteAnalytics,
    getRealtimeEvents
};
