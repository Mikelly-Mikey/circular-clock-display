document.addEventListener("DOMContentLoaded", () => {
  const clockDial = document.querySelector(".clock-dial");
  const yearDisplayElement = document.getElementById("year-display");

  const ringData = {
    seconds: {
      id: "seconds-ring-container",
      count: 60,
      start: 0,
      prefix: "",
      suffix: "",
      size: 100,
      step: 5,
      previousValue: null, // New: Track previous value for continuous rotation
      totalRotation: 0, // New: Track total accumulated rotation
    }, // Only show every 5th label
    minutes: {
      id: "minutes-ring-container",
      count: 60,
      start: 0,
      prefix: "",
      suffix: "",
      size: 160,
      previousValue: null, // New
      totalRotation: 0, // New
      step: 5,
    }, // Only show every 5th label
    hours: {
      id: "hours-ring-container",
      count: 24,
      start: 0,
      prefix: "",
      suffix: "",
      size: 220,
      previousValue: null, // New
      totalRotation: 0, // New
      step: 1,
    },
    days: {
      id: "days-ring-container",
      count: 7,
      start: 0,
      labels: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"],
      size: 280,
      step: 1,
      previousValue: null, // New
      totalRotation: 0, // New
    },
    dates: {
      id: "dates-ring-container",
      count: 31,
      start: 1,
      prefix: "",
      suffix: "",
      size: 340,
      previousValue: null, // New
      totalRotation: 0, // New
      step: 1,
    },
    months: {
      id: "months-ring-container",
      count: 12,
      start: 0,
      labels: [
        "JAN",
        "FEB",
        "MAR",
        "APR",
        "MAY",
        "JUN",
        "JUL",
        "AUG",
        "SEP",
        "OCT",
        "NOV",
        "DEC",
      ],
      size: 400,
      previousValue: null, // New
      totalRotation: 0, // New
      step: 1,
    },
  };

  // Helper to dynamically create and position ring items
  function populateRing(
    ringId,
    count,
    startValue,
    labels,
    ringSize,
    displayStep
  ) {
    const ringContainer = document.getElementById(ringId);
    ringContainer.innerHTML = ""; // Clear existing items

    const angleStep = 360 / count;
    const radius = ringSize / 2; // Radius to place items on

    for (let i = 0; i < count; i++) {
      const item = document.createElement("div");
      item.classList.add("ring-item");

      const value = labels ? labels[i] : i + startValue;

      // Only add text content if 'i' is a multiple of displayStep
      if (i % displayStep === 0) {
        item.textContent = String(value).padStart(2, "0"); // Pad with '0' for numbers
      } else {
        // For intermediate ticks, use a small dot or dash if you want
        // item.textContent = '·';
      }

      const currentAngle = i * angleStep;
      // Position item: rotate container, translate out, then counter-rotate item to keep upright
      //
      item.style.transform = `rotate(${currentAngle}deg) translate(0, -${radius}px) rotate(-${currentAngle}deg)`;
      // Store the actual value, handling the 0-hour as 24 for dataset.value
      //
      item.dataset.value = labels
        ? labels[i]
        : ringId === ringData.hours.id && i === 0 && count === 24
        ? 24
        : i + startValue;
      ringContainer.appendChild(item);
    }
  }

  // --- POPULATE RINGS ---
  // The steps parameter (ringData.XX.step) is now passed to control density.
  populateRing(
    ringData.seconds.id,
    ringData.seconds.count,
    ringData.seconds.start,
    null,
    ringData.seconds.size,
    ringData.seconds.step
  );
  populateRing(
    ringData.minutes.id,
    ringData.minutes.count,
    ringData.minutes.start,
    null,
    ringData.minutes.size,
    ringData.minutes.step
  );
  populateRing(
    ringData.hours.id,
    ringData.hours.count,
    ringData.hours.start,
    null,
    ringData.hours.size,
    ringData.hours.step
  );
  populateRing(
    ringData.days.id,
    ringData.days.count,
    ringData.days.start,
    ringData.days.labels,
    ringData.days.size,
    ringData.days.step
  );
  populateRing(
    ringData.dates.id,
    ringData.dates.count,
    ringData.dates.start,
    null,
    ringData.dates.size,
    ringData.dates.step
  );
  populateRing(
    ringData.months.id,
    ringData.months.count,
    ringData.months.start,
    ringData.months.labels,
    ringData.months.size,
    ringData.months.step
  );

  function updateClock() {
    const now = new Date();

    const seconds = now.getSeconds();
    const minutes = now.getMinutes();
    const hours = now.getHours(); // 0-23
    const dayIndex = now.getDay(); // 0 (Sunday) - 6 (Saturday)
    const date = now.getDate(); // 1-31
    const monthIndex = now.getMonth(); // 0 (Jan) - 11 (Dec)
    const year = now.getFullYear();

    // --- Update Year Display ---
    yearDisplayElement.textContent = year;
    // --- Ring Rotations and Highlighting ---

    // Function to rotate a ring and highlight its current value
    function rotateAndHighlightRing(
      ringType,
      currentValue,
      isMonthOrDay = false
    ) {
      const data = ringData[ringType];
      const ringContainer = document.getElementById(data.id);
      const items = ringContainer.querySelectorAll(".ring-item");

      // Remove previous highlights
      items.forEach((item) => item.classList.remove("highlight"));

      let itemToHighlight = null;
      let valueForRotation = currentValue; // This will be the value used for calculating rotation

      if (isMonthOrDay) {
        // For labels like JAN, MON
        itemToHighlight = Array.from(items).find(
          (item) => item.dataset.value === data.labels[currentValue]
        );
        currentItemIndex = data.labels.indexOf(data.labels[currentValue]);
        valueForRotation = currentValue; // For labels, currentValue is already the index
      } else {
        // For numbers
        // Adjust currentValue for hours if 0 is displayed as 24 on the ring
        //
        if (ringType === "hours" && currentValue === 0) {
          valueForRotation = 24;
        }
        itemToHighlight = Array.from(items).find((item) => {
          return parseInt(item.dataset.value) === valueForRotation;
        });
      }

      // Highlight the current segment (even if text is hidden, the segment is highlighted)
      if (itemToHighlight) {
        itemToHighlight.classList.add("highlight");
      }

      // Calculate rotation for the entire ring container
      const angleStep = 360 / data.count;

      // Adjust for rings that don't start at 0 (like the dates ring)
      const rotationValue = valueForRotation - data.start;

      // Continuous rotation logic
      if (data.previousValue === null) {
        // Initial setup: set rotation to align current value at the top
        data.totalRotation = -rotationValue * angleStep - 90;
      } else {
        let delta = valueForRotation - data.previousValue;

        // Handle wrap-around for continuous clockwise rotation
        if (delta < 0) {
          delta += data.count; // Example: -59 + 60 = 1 (for seconds)
        }

        data.totalRotation -= delta * angleStep; // Subtract to make values rotate clockwise
      }

      ringContainer.style.transform = `translate(-50%, -50%) rotate(${data.totalRotation}deg)`;
      data.previousValue = valueForRotation; // Store the value used for rotation for the next iteration
    }

    // Handle varying days in a month for the dates ring
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate(); // Last day of current month
    if (ringData.dates.count !== daysInMonth) {
      // When the number of days changes, reset rotation to prevent misalignment.
      ringData.dates.previousValue = null;
      ringData.dates.totalRotation = 0;
      ringData.dates.count = daysInMonth;
      // Repopulate the dates ring with the correct number of days
      populateRing(
        ringData.dates.id,
        ringData.dates.count,
        ringData.dates.start,
        null,
        ringData.dates.size,
        ringData.dates.step
      );
    }

    rotateAndHighlightRing("seconds", seconds);
    rotateAndHighlightRing("minutes", minutes);
    rotateAndHighlightRing("hours", hours);
    rotateAndHighlightRing("days", dayIndex, true);
    rotateAndHighlightRing("dates", date);
    rotateAndHighlightRing("months", monthIndex, true);
  }

  // Update every second for smooth animation
  setInterval(updateClock, 1000);

  // Initial call to display immediately
  updateClock();
});
