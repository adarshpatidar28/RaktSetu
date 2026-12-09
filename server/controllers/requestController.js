import BloodRequest from '../models/BloodRequest.js';
import User from '../models/User.js';
import { findAndNotifyDonors } from '../services/donorMatcher.js';

// 1. SUBMIT A BLOOD REQUEST
export const createBloodRequest = async (req, res) => {
  try {
    const { bloodGroup, hospitalName, longitude, latitude, acknowledgmentAccepted } = req.body;

    if (!acknowledgmentAccepted) {
      return res.status(400).json({
        success: false,
        message: 'You must tick the acknowledgment box before submitting a request.',
      });
    }

    if (!bloodGroup || !hospitalName || longitude === undefined || latitude === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Blood group, hospital/nearby place, and location coordinates are required.',
      });
    }

    const newRequest = await BloodRequest.create({
      requester: req.user._id,
      bloodGroup,
      hospitalName,
      location: {
        type: 'Point',
        coordinates: [Number(longitude), Number(latitude)],
      },
      acknowledgmentAccepted: true,
      status: 'Request Submitted',
    });

    // Get Socket.io instance attached to Express app
    const io = req.app.get('io');

    // Run radius expansion & donor email notifications in the background
    findAndNotifyDonors(newRequest._id, io).catch((err) =>
      console.error('Donor matching background error:', err.message)
    );

    res.status(201).json({
      success: true,
      message: 'Request submitted! Finding the nearest donors...',
      request: newRequest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. TRACK REQUEST STATUS & ACCEPTED DONORS
export const trackBloodRequest = async (req, res) => {
  try {
    const bloodRequest = await BloodRequest.findById(req.params.id).populate('requester', 'name mobile');
    if (!bloodRequest) {
      return res.status(404).json({ success: false, message: 'Blood request not found' });
    }

    res.status(200).json({
      success: true,
      request: bloodRequest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. HANDLE DONOR CLICKING "YES" OR "NO" IN THEIR EMAIL
export const handleDonorEmailResponse = async (req, res) => {
  try {
    const { id } = req.params; // Request ID
    const { donorId, action } = req.query;

    const bloodRequest = await BloodRequest.findById(id);
    if (!bloodRequest) {
      return res.status(404).send('<h2>Blood request not found or already closed.</h2>');
    }

    if (action === 'no') {
      return res.send(`
        <div style="font-family: Arial; text-align: center; padding: 50px;">
          <h2 style="color: #6b7280;">Thank you for letting us know!</h2>
          <p>We have noted that you are unavailable right now.</p>
        </div>
      `);
    }

    if (action === 'yes') {
      const donor = await User.findById(donorId);
      if (!donor) {
        return res.status(404).send('<h2>Donor account not found.</h2>');
      }

      // Prevent adding the same donor twice if they click the email link twice
      const alreadyAccepted = bloodRequest.acceptedDonors.some(
        (d) => d.donor.toString() === donorId
      );

      if (!alreadyAccepted) {
        bloodRequest.acceptedDonors.push({
          donor: donor._id,
          name: donor.name,
          mobile: donor.mobile,
        });
        bloodRequest.status = 'Donor Found';
        await bloodRequest.save();

        // Emit real-time update via Socket.io to the requester's tracking screen!
        const io = req.app.get('io');
        if (io) {
          io.to(id.toString()).emit('donorAccepted', bloodRequest);
        }
      }

      return res.send(`
        <div style="font-family: Arial; text-align: center; padding: 50px; border: 2px solid #16a34a; max-width: 500px; margin: 40px auto; border-radius: 12px;">
          <h2 style="color: #16a34a;">❤️ Thank You, ${donor.name}!</h2>
          <p>Your name and contact details have been shared with the patient's family.</p>
          <p><strong>Hospital / Location:</strong> ${bloodRequest.hospitalName}</p>
        </div>
      `);
    }

    res.status(400).send('Invalid action.');
  } catch (error) {
    res.status(500).send(`Error: ${error.message}`);
  }
};
