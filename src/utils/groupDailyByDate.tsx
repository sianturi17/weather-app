export type DailyData = {
  time: string[];
  weathercode: number[];
};

export const groupDailyByDate = ({ daily }: { daily: DailyData }) => {
  const { time, weathercode } = daily;

  return time.map((date, index) => ({
    date,
    code: weathercode[index],
  }));
};
