import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download, FileText, Printer } from "lucide-react";

export function ReportsPage() {
  const revenueData = [
    { month: "Jan", revenue: 4500 },
    { month: "Feb", revenue: 5200 },
    { month: "Mar", revenue: 4800 },
    { month: "Apr", revenue: 6100 },
    { month: "May", revenue: 7300 },
    { month: "Jun", revenue: 6800 },
    { month: "Jul", revenue: 7900 },
    { month: "Aug", revenue: 8200 },
    { month: "Sep", revenue: 7600 },
    { month: "Oct", revenue: 8500 },
    { month: "Nov", revenue: 9100 },
  ];

  const peakHoursData = [
    { hour: "06:00", count: 15 },
    { hour: "08:00", count: 85 },
    { hour: "10:00", count: 95 },
    { hour: "12:00", count: 110 },
    { hour: "14:00", count: 90 },
    { hour: "16:00", count: 105 },
    { hour: "18:00", count: 100 },
    { hour: "20:00", count: 60 },
  ];

  const popularSpotsData = [
    { spot: "A-01", uses: 245 },
    { spot: "A-02", uses: 230 },
    { spot: "B-01", uses: 220 },
    { spot: "A-03", uses: 215 },
    { spot: "B-02", uses: 210 },
    { spot: "C-01", uses: 205 },
  ];

  const occupancyData = [
    { month: "Jan", occupancy: 72 },
    { month: "Feb", occupancy: 75 },
    { month: "Mar", occupancy: 78 },
    { month: "Apr", occupancy: 82 },
    { month: "May", occupancy: 85 },
    { month: "Jun", occupancy: 88 },
    { month: "Jul", occupancy: 90 },
    { month: "Aug", occupancy: 87 },
    { month: "Sep", occupancy: 85 },
    { month: "Oct", occupancy: 89 },
    { month: "Nov", occupancy: 92 },
  ];

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Reports</h1>
          <p className="text-muted-foreground">Analytics and insights for your parking lot</p>
        </div>
        <div className="flex gap-2">
          <Select defaultValue="monthly">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Revenue (Nov)</p>
            <p className="text-3xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              $9,100
            </p>
            <p className="text-sm text-green-600">+7.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Avg. Occupancy Rate</p>
            <p className="text-3xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              92%
            </p>
            <p className="text-sm text-green-600">+3.4% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Reservations</p>
            <p className="text-3xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              1,847
            </p>
            <p className="text-sm text-green-600">+12.3% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Monthly Revenue
            </CardTitle>
            <CardDescription>Revenue trend over the past 11 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#2B66F0" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Peak Parking Hours
            </CardTitle>
            <CardDescription>Busiest times of the day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#00C896" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Most Popular Spots
            </CardTitle>
            <CardDescription>Frequently used parking spaces</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={popularSpotsData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="spot" type="category" />
                <Tooltip />
                <Legend />
                <Bar dataKey="uses" fill="#2B66F0" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              Monthly Occupancy Rate
            </CardTitle>
            <CardDescription>Average occupancy percentage by month</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={occupancyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="occupancy" stroke="#00C896" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
            Export Reports
          </CardTitle>
          <CardDescription>Download or print your reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button className="bg-primary hover:bg-primary/90">
              <Download className="mr-2 h-4 w-4" /> Export as PDF
            </Button>
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" /> Export as Excel
            </Button>
            <Button variant="outline">
              <Printer className="mr-2 h-4 w-4" /> Print Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
