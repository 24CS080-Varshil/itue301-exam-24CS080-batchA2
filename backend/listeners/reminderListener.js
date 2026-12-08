
const appointmentEvents = require("../events/appointmentEvents");

function timestamp() {
  return new Date().toISOString();
}

appointmentEvents.on("appointment-booked", async (data) => {
  try {
    console.log(`[REMINDER] start ${timestamp()}`);
    console.log(
      `Appointment: ${data.appointmentNo} | Doctor: ${data.doctorName} | Date: ${data.date} | Time: ${data.timeSlot}`
    );

    // Simulate sending an SMS reminder (2 seconds).
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(`[REMINDER] done ${timestamp()}`);
  } catch (error) {
    console.error(`[REMINDER] error ${timestamp()}:`, error.message);
  }
});

module.exports = appointmentEvents;
