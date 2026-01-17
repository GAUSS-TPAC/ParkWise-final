import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Download, CalendarIcon } from "lucide-react";
import { format } from "date-fns";

export function PaymentsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [date, setDate] = useState<Date>();

  const payments = [
    {
      id: "PAY-001",
      user: "John Doe",
      amount: "$45.00",
      date: "2025-11-17 14:30",
      status: "paid",
      method: "card",
    },
    {
      id: "PAY-002",
      user: "Sarah Smith",
      amount: "$35.00",
      date: "2025-11-17 13:15",
      status: "paid",
      method: "cash",
    },
    {
      id: "PAY-003",
      user: "Mike Johnson",
      amount: "$25.00",
      date: "2025-11-17 11:45",
      status: "pending",
      method: "mobile",
    },
    {
      id: "PAY-004",
      user: "Emily Davis",
      amount: "$60.00",
      date: "2025-11-17 10:20",
      status: "paid",
      method: "card",
    },
    {
      id: "PAY-005",
      user: "Robert Brown",
      amount: "$15.00",
      date: "2025-11-17 09:00",
      status: "failed",
      method: "card",
    },
    {
      id: "PAY-006",
      user: "Jessica Wilson",
      amount: "$50.00",
      date: "2025-11-16 16:30",
      status: "paid",
      method: "mobile",
    },
  ];

  const filteredPayments = payments.filter((payment) => {
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    const matchesMethod = methodFilter === "all" || payment.method === methodFilter;
    return matchesStatus && matchesMethod;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500";
      case "pending":
        return "bg-yellow-500";
      case "failed":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getMethodLabel = (method: string) => {
    switch (method) {
      case "card":
        return "Credit Card";
      case "cash":
        return "Cash";
      case "mobile":
        return "Mobile Money";
      default:
        return method;
    }
  };

  const totalRevenue = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + parseFloat(p.amount.replace("$", "")), 0);

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Payments</h1>
          <p className="text-muted-foreground">Track and manage payment transactions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
            <p className="text-3xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              ${totalRevenue.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Successful Payments</p>
            <p className="text-3xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              {payments.filter((p) => p.status === "paid").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Pending/Failed</p>
            <p className="text-3xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              {payments.filter((p) => p.status !== "paid").length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex gap-4 mb-6">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-60">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
              </PopoverContent>
            </Popover>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="card">Credit Card</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="mobile">Mobile Money</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                    {payment.id}
                  </TableCell>
                  <TableCell>{payment.user}</TableCell>
                  <TableCell style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                    {payment.amount}
                  </TableCell>
                  <TableCell>{payment.date}</TableCell>
                  <TableCell>{getMethodLabel(payment.method)}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(payment.status)}>{payment.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
