/**
 * Pollution Detection Logic — Rule-Based Classification System
 *
 * Classifies water quality as Safe / Moderate / Unsafe based on:
 * - pH level (ideal: 6.5 – 8.5)
 * - Turbidity in NTU (ideal: < 10)
 * - Dissolved Oxygen in mg/L (ideal: > 6)
 *
 * Also generates severity, possible causes, and recommended actions.
 */

function classifyWater(pH, turbidity, dissolvedOxygen) {
  const issues = [];

  // --- pH Analysis ---
  if (pH < 5.0 || pH > 9.5) {
    issues.push({ param: "pH", severity: "critical", value: pH });
  } else if (pH < 6.0 || pH > 9.0) {
    issues.push({ param: "pH", severity: "warning", value: pH });
  } else if (pH < 6.5 || pH > 8.5) {
    issues.push({ param: "pH", severity: "mild", value: pH });
  }

  // --- Turbidity Analysis ---
  if (turbidity > 50) {
    issues.push({ param: "turbidity", severity: "critical", value: turbidity });
  } else if (turbidity > 25) {
    issues.push({ param: "turbidity", severity: "warning", value: turbidity });
  } else if (turbidity > 10) {
    issues.push({ param: "turbidity", severity: "mild", value: turbidity });
  }

  // --- Dissolved Oxygen Analysis ---
  if (dissolvedOxygen < 2.0) {
    issues.push({ param: "dissolvedOxygen", severity: "critical", value: dissolvedOxygen });
  } else if (dissolvedOxygen < 4.0) {
    issues.push({ param: "dissolvedOxygen", severity: "warning", value: dissolvedOxygen });
  } else if (dissolvedOxygen < 6.0) {
    issues.push({ param: "dissolvedOxygen", severity: "mild", value: dissolvedOxygen });
  }

  // --- Overall Classification ---
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const mildCount = issues.filter((i) => i.severity === "mild").length;

  let status, severity, color;

  if (criticalCount >= 1) {
    status = "unsafe";
    severity = "High";
    color = "red";
  } else if (warningCount >= 2 || (warningCount >= 1 && mildCount >= 1)) {
    status = "unsafe";
    severity = "High";
    color = "red";
  } else if (warningCount >= 1) {
    status = "moderate";
    severity = "Medium";
    color = "yellow";
  } else if (mildCount >= 2) {
    status = "moderate";
    severity = "Medium";
    color = "yellow";
  } else if (mildCount >= 1) {
    status = "moderate";
    severity = "Low";
    color = "yellow";
  } else {
    status = "safe";
    severity = "None";
    color = "green";
  }

  // --- Generate Insights ---
  const causes = getPossibleCauses(issues, pH, turbidity, dissolvedOxygen);
  const actions = getSuggestedActions(status, issues);
  const alert = status === "unsafe";

  return {
    status,
    severity,
    color,
    alert,
    causes,
    actions,
    parameterStatus: {
      pH: paramStatus(pH, 6.5, 8.5, 5.0, 9.5),
      turbidity: paramStatusInverse(turbidity, 10, 25, 50),
      dissolvedOxygen: paramStatusDO(dissolvedOxygen, 6.0, 4.0, 2.0),
    },
  };
}

function paramStatus(value, safeLow, safeHigh, criticalLow, criticalHigh) {
  if (value >= safeLow && value <= safeHigh) return "safe";
  if (value >= criticalLow && value <= criticalHigh) return "warning";
  return "critical";
}

function paramStatusInverse(value, safeMax, warningMax, criticalMax) {
  if (value <= safeMax) return "safe";
  if (value <= warningMax) return "warning";
  if (value <= criticalMax) return "warning";
  return "critical";
}

function paramStatusDO(value, safeMin, warningMin, _criticalMin) {
  if (value >= safeMin) return "safe";
  if (value >= warningMin) return "warning";
  return "critical";
}

function getPossibleCauses(issues, pH, turbidity, dissolvedOxygen) {
  const causes = [];

  for (const { param, severity, value } of issues) {
    if (param === "pH") {
      if (value < 6.0) {
        causes.push("Acidic contamination — possible industrial discharge or acid rain");
      } else if (value > 8.5) {
        causes.push("Alkaline contamination — possible detergent or chemical waste runoff");
      } else {
        causes.push("Slight pH imbalance — possible agricultural runoff");
      }
    } else if (param === "turbidity") {
      if (severity === "critical") {
        causes.push("Very high sediment load — likely sewage discharge or construction runoff");
      } else if (severity === "warning") {
        causes.push("Elevated turbidity — possible soil erosion or stormwater runoff");
      } else {
        causes.push("Mild turbidity increase — possible algae bloom or organic matter");
      }
    } else if (param === "dissolvedOxygen") {
      if (severity === "critical") {
        causes.push("Severely low oxygen — possible eutrophication or heavy organic waste");
      } else if (severity === "warning") {
        causes.push("Low dissolved oxygen — possible nutrient pollution or thermal discharge");
      } else {
        causes.push("Slightly reduced oxygen — possible urbanization impact");
      }
    }
  }

  if (causes.length === 0) {
    causes.push("No significant pollution indicators detected");
  }

  return causes;
}

function getSuggestedActions(status, issues) {
  const actions = [];

  if (status === "unsafe") {
    actions.push("⚠️ Avoid direct contact with and consumption of this water");
    actions.push("🔬 Immediate laboratory testing recommended");
    actions.push("📢 Notify local water authority for urgent investigation");

    for (const { param, severity } of issues) {
      if (param === "pH" && severity === "critical") {
        actions.push("🧪 pH neutralization treatment required");
      }
      if (param === "turbidity" && severity === "critical") {
        actions.push("🏗️ Identify and stop source of sediment/sewage discharge");
      }
      if (param === "dissolvedOxygen" && severity === "critical") {
        actions.push("💨 Emergency aeration of the water body needed");
      }
    }
  } else if (status === "moderate") {
    actions.push("⚡ Water may require filtration before use");
    actions.push("📊 Increase monitoring frequency for this location");
    actions.push("🔍 Investigate nearby land-use changes or discharge sources");
  } else {
    actions.push("✅ Water quality is within safe limits");
    actions.push("📋 Continue routine monitoring");
  }

  return actions;
}

module.exports = { classifyWater };
