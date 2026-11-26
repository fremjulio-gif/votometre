import {
  getConsensusPointsByElection,
  getAllStatPoints,
  getMacroMetrics,
} from "@/lib/data";
import { HomeClient } from "@/components/HomeClient";

export const revalidate = 3600;

export default async function HomePage() {
  const [points2024, allPoints, macro] = await Promise.all([
    getConsensusPointsByElection("legis-2024-t2"),
    getAllStatPoints(),
    getMacroMetrics(),
  ]);

  const pointsToDisplay =
    points2024.length > 0
      ? points2024
      : await getConsensusPointsByElection("euro-2024");

  return (
    <HomeClient
      pointsToDisplay={pointsToDisplay}
      allPoints={allPoints}
      macro={macro}
    />
  );
}
