import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Fallback data when no real data is available
const fallbackScanData = [
  { date: "Jan 1", scans: 45 },
  { date: "Jan 2", scans: 52 },
  { date: "Jan 3", scans: 61 },
  { date: "Jan 4", scans: 38 },
  { date: "Jan 5", scans: 47 },
  { date: "Jan 6", scans: 73 },
  { date: "Jan 7", scans: 89 },
  { date: "Jan 8", scans: 94 },
  { date: "Jan 9", scans: 67 },
  { date: "Jan 10", scans: 82 },
];

const fallbackCountryData = [
  { country: "Russia", scans: 3245, percentage: 38 },
  { country: "United States", scans: 1879, percentage: 22 },
  { country: "Germany", scans: 1234, percentage: 15 },
  { country: "United Kingdom", scans: 987, percentage: 12 },
  { country: "Others", scans: 1094, percentage: 13 },
];

const fallbackDeviceData = [
  { device: "Mobile", scans: 6234, fill: "hsl(var(--chart-1))" },
  { device: "Desktop", scans: 1891, fill: "hsl(var(--chart-2))" },
  { device: "Tablet", scans: 314, fill: "hsl(var(--chart-3))" },
];

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function ScanAnalyticsChart() {
  const [timeRange, setTimeRange] = useState("7d");
  
  const { data: analyticsData, isLoading } = useQuery<{
    scanTrends: Array<{ date: string; scans: number }>;
    countries: Array<{ country: string; scans: number; percentage: number }>;
    devices: Array<{ device: string; scans: number; fill: string }>;
  }>({ 
    queryKey: [`/api/analytics/charts/${timeRange}`],
    retry: false,
  });
  
  const scanData = analyticsData?.scanTrends || fallbackScanData;
  const countryData = analyticsData?.countries || fallbackCountryData;
  const deviceData = analyticsData?.devices || fallbackDeviceData;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Scan Trends */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle data-testid="chart-title-scans">Scan Analytics</CardTitle>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32" data-testid="select-time-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 3 months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scanData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-muted-foreground"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    className="text-muted-foreground"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="scans" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 5 }}
                    activeDot={{ r: 7, stroke: "hsl(var(--primary))", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Geographic Distribution */}
      <Card>
        <CardHeader>
          <CardTitle data-testid="chart-title-geography">Geographic Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {countryData.map((item, index) => (
              <div key={item.country} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-foreground" data-testid={`country-${item.country.toLowerCase().replace(' ', '-')}`}>
                    {item.country}
                  </span>
                </div>
                <span className="text-muted-foreground text-sm">
                  {item.scans.toLocaleString()} scans ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Device Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle data-testid="chart-title-devices">Device Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deviceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="scans"
                >
                  {deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {deviceData.map((item, index) => (
              <div key={item.device} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-sm text-foreground">{item.device}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {item.scans.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
