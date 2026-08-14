import { useEffect, useState } from "react";

interface GreetingProps {
  doctorName: string;
}

export default function DashboardGreeting({ doctorName }: GreetingProps) {
  const [greeting, setGreeting] = useState("Good Morning");

  useEffect(() => {
    // Determine greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting("Good Morning");
    } else if (hour < 18) {
      setGreeting("Good Afternoon");
    } else {
      setGreeting("Good Evening");
    }
  }, []);

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-8 text-white mb-8 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">{greeting}, {doctorName}! 👋</h1>
          <p className="text-blue-100 text-lg">
            Welcome back to your medical practice dashboard
          </p>
          <p className="text-blue-100 text-sm mt-2">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="text-6xl">
          {greeting.includes("Morning") && "🌅"}
          {greeting.includes("Afternoon") && "☀️"}
          {greeting.includes("Evening") && "🌙"}
        </div>
      </div>
    </div>
  );
}
