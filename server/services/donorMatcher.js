import User from '../models/User.js';
import BloodRequest from '../models/BloodRequest.js';
import redis from '../config/redis.js';
import { sendEmail } from '../config/mailer.js';

export const findAndNotifyDonors = async (requestId, io) => {
  const bloodRequest = await BloodRequest.findById(requestId).populate('requester', 'name mobile');
  if (!bloodRequest) return;

  // Update status to "Searching Donors" and notify requester via WebSocket
  bloodRequest.status = 'Searching Donors';
  await bloodRequest.save();
  if (io) {
    io.to(requestId.toString()).emit('requestStatusUpdated', bloodRequest);
  }

  const redisNotifiedKey = `notified_donors:${requestId}`;
  const targetDonorCount = 10;
  const maxRadiusKm = 10;

  // Calculate the cutoff date for 120-day cooldown
  const cooldownCutoffDate = new Date(Date.now() - 120 * 24 * 60 * 60 * 1000);

  let totalNotified = 0;

  // Loop radius: 1km, 2km, 3km ... up to 10km max
  for (let radiusKm = 1; radiusKm <= maxRadiusKm; radiusKm++) {
    if (totalNotified >= targetDonorCount) break;

    bloodRequest.currentSearchRadiusKm = radiusKm;
    await bloodRequest.save();

    // Get list of donor IDs already emailed in smaller radiuses from Redis
    const alreadyNotifiedIds = await redis.smembers(redisNotifiedKey);

    // Find eligible donors within radiusKm (MongoDB $maxDistance takes meters)
    const nearbyDonors = await User.find({
      _id: {
        $ne: bloodRequest.requester._id, // Exclude the person requesting blood
        $nin: alreadyNotifiedIds,        // Exclude donors already notified in smaller radius
      },
      bloodGroup: bloodRequest.bloodGroup,
      $or: [
        { lastDonationDate: null },
        { lastDonationDate: { $lte: cooldownCutoffDate } }, // 120-day cooldown check
      ],
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: bloodRequest.location.coordinates,
          },
          $maxDistance: radiusKm * 1000, // Convert km to meters
        },
      },
    }).limit(targetDonorCount - totalNotified);

    for (const donor of nearbyDonors) {
      // Mark donor as notified in Redis (expires in 24 hours)
      await redis.sadd(redisNotifiedKey, donor._id.toString());
      await redis.expire(redisNotifiedKey, 86400);

      // Build clickable Yes / No links pointing to our backend
      const yesUrl = `${process.env.SERVER_URL}/api/requests/${requestId}/respond?donorId=${donor._id}&action=yes`;
      const noUrl = `${process.env.SERVER_URL}/api/requests/${requestId}/respond?donorId=${donor._id}&action=no`;

      // Send actionable email to donor
      await sendEmail({
        to: donor.email,
        subject: `🚨 Urgent ${bloodRequest.bloodGroup} Blood Needed Near ${bloodRequest.hospitalName} - RaktSetu`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 2px solid #dc2626; border-radius: 10px; overflow: hidden;">
            <div style="background-color: #dc2626; color: #ffffff; padding: 16px 24px;">
              <h2 style="margin: 0;">🩸 Urgent Blood Donation Request</h2>
            </div>
            <div style="padding: 24px; background-color: #ffffff; color: #1f2937;">
              <p>Hello <strong>${donor.name}</strong>,</p>
              <p>Someone within <strong>${radiusKm} km</strong> of your location urgently needs <strong>${bloodRequest.bloodGroup}</strong> blood.</p>
              
              <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 12px 16px; margin: 16px 0;">
                <p style="margin: 4px 0;"><strong>Patient / Requester Name:</strong> ${bloodRequest.requester.name}</p>
                <p style="margin: 4px 0;"><strong>Contact Number:</strong> ${bloodRequest.requester.mobile}</p>
                <p style="margin: 4px 0;"><strong>Hospital / Nearby Location:</strong> ${bloodRequest.hospitalName}</p>
                <p style="margin: 4px 0;"><strong>Required Blood Group:</strong> <span style="color: #dc2626; font-weight: bold;">${bloodRequest.bloodGroup}</span></p>
              </div>

              <p style="margin-top: 20px; font-weight: bold;">Can you help save a life today?</p>
              <div style="margin: 20px 0;">
                <a href="${yesUrl}" style="background-color: #16a34a; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; margin-right: 12px;">
                  ✅ Yes, I am happy to donate
                </a>
                <a href="${noUrl}" style="background-color: #6b7280; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                  ❌ Sorry, I am unavailable
                </a>
              </div>
            </div>
          </div>
        `,
      });

      totalNotified++;
      if (totalNotified >= targetDonorCount) break;
    }
  }

  console.log(`📡 Request ${requestId}: Notified ${totalNotified} eligible donors up to ${bloodRequest.currentSearchRadiusKm} km.`);
};
