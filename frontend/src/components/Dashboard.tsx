import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ParkingCircle, CheckCircle, XCircle, DollarSign, TrendingUp, Clock } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export function Dashboard() {
  const stats = [
    {
      title: "Total Parking Spots",
      value: "120",
      icon: ParkingCircle,
      color: "bg-blue-500",
      change: "+12%",
    },
    {
      title: "Occupied Spots",
      value: "87",
      icon: XCircle,
      color: "bg-red-500",
      change: "+8%",
    },
    {
      title: "Free Spots",
      value: "33",
      icon: CheckCircle,
      color: "bg-green-500",
      change: "-8%",
    },
    {
      title: "Today's Revenue",
      value: "$1,247",
      icon: DollarSign,
      color: "bg-primary",
      change: "+23%",
    },
  ];

  const dailyActivity = [
    { time: "00:00", spots: 20 },
    { time: "04:00", spots: 15 },
    { time: "08:00", spots: 65 },
    { time: "12:00", spots: 87 },
    { time: "16:00", spots: 92 },
    { time: "20:00", spots: 75 },
    { time: "24:00", spots: 45 },
  ];

  const paymentsData = [
    { day: "Mon", amount: 890 },
    { day: "Tue", amount: 1200 },
    { day: "Wed", amount: 950 },
    { day: "Thu", amount: 1100 },
    { day: "Fri", amount: 1400 },
    { day: "Sat", amount: 1650 },
    { day: "Sun", amount: 1300 },
  ];

  const occupancyData = [
    { name: "Occupied", value: 87, color: "#FF4C4C" },
    { name: "Available", value: 33, color: "#00C896" },
  ];

  const recentActivity = [
    { id: "1", type: "Check-in", user: "John Doe", spot: "A-15", time: "2 min ago", status: "success" },
    { id: "2", type: "Payment", user: "Sarah Smith", amount: "$15.00", time: "5 min ago", status: "success" },
    { id: "3", type: "Check-out", user: "Mike Johnson", spot: "B-23", time: "8 min ago", status: "success" },
    { id: "4", type: "Check-in", user: "Emily Davis", spot: "C-07", time: "12 min ago", status: "success" },
    { id: "5", type: "Payment", user: "Robert Brown", amount: "$20.00", time: "15 min ago", status: "success" },
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Dashboard</h1>
        <p className="text-muted-foreground">Overview of your parking lot management</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <span className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                <p className="text-3xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Daily Parking Activity
            </CardTitle>
            <CardDescription>Occupied spots throughout the day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="spots" stroke="#2B66F0" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Payments per Day
            </CardTitle>
            <CardDescription>Revenue breakdown by day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={paymentsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="amount" fill="#00C896" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Occupancy Ratio
            </CardTitle>
            <CardDescription>Current parking status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Recent Activity
            </CardTitle>
            <CardDescription>Latest check-ins, check-outs, and payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p>{activity.type} - {activity.user}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.spot || activity.amount} • {activity.time}
                      </p>
                    </div>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
