// EDIT: mock data for the liquid bar chart. Each dataset becomes a dropdown
// option and needs exactly four bars; values are on a 0–VALUE_MAX scale.
export const CHART_TITLE = "Reservoir levels";
export const VALUE_MAX = 100;
export const VALUE_SUFFIX = "%";
export const DEFAULT_DATASET_ID = "spring";

export const DATASETS = [
  {
    id: "spring",
    label: "Spring",
    bars: [
      { label: "North", value: 64 },
      { label: "East", value: 48 },
      { label: "South", value: 72 },
      { label: "West", value: 55 },
    ],
  },
  {
    id: "summer",
    label: "Summer",
    bars: [
      { label: "North", value: 31 },
      { label: "East", value: 18 },
      { label: "South", value: 42 },
      { label: "West", value: 24 },
    ],
  },
  {
    id: "monsoon",
    label: "Monsoon",
    bars: [
      { label: "North", value: 92 },
      { label: "East", value: 84 },
      { label: "South", value: 97 },
      { label: "West", value: 88 },
    ],
  },
  {
    id: "winter",
    label: "Winter",
    bars: [
      { label: "North", value: 58 },
      { label: "East", value: 67 },
      { label: "South", value: 46 },
      { label: "West", value: 73 },
    ],
  },
];
