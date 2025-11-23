'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

type MetricsData = {
  counters: Record<string, number>;
  gauges: Record<string, number>;
  histograms: Record<
    string,
    {
      count: number;
      sum: number;
      min: number;
      max: number;
      p50: number;
      p90: number;
      p95: number;
      p99: number;
      avg: number;
      key: string;
      description: string;
      value: {
        buckets: Record<number, [number, number]>; // Histogram bucket data [bound, count]
      };
    }
  >;
  meters: Record<
    string,
    {
      count: number;
      m1_rate: number;
      m5_rate: number;
      m15_rate: number;
      mean_rate: number;
    }
  >;
  timers: Record<
    string,
    {
      count: number;
      m1_rate: number;
      m5_rate: number;
      m15_rate: number;
      mean_rate: number;
      p50: number;
      p90: number;
      p95: number;
      p99: number;
      min: number;
      max: number;
      mean: number;
      stddev: number;
    }
  >;
};

export default function StatsPage() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        setLoading(true);
        const response = await fetch('/api/metrics');
        if (!response.ok) {
          throw new Error(`Error fetching metrics: ${response.statusText}`);
        }

        const data = await response.json();
        console.log(data);
        setMetrics(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to fetch metrics'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMetrics();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <h2 className="text-lg font-semibold text-red-700">Error</h2>
          <p className="text-red-600">{error}</p>
          <p className="mt-2">
            Make sure the metrics API is working correctly.
          </p>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return null;
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Prisma Database Metrics</h1>
        <Badge variant="outline" className="px-3 py-1">
          Auto-refreshes every 30s
        </Badge>
      </div>

      <Tabs defaultValue="histograms">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="histograms">Histograms</TabsTrigger>
          <TabsTrigger value="gauges">Gauges</TabsTrigger>
          <TabsTrigger value="counters">Counters</TabsTrigger>
          <TabsTrigger value="timers">Timers</TabsTrigger>
          <TabsTrigger value="meters">Meters</TabsTrigger>
        </TabsList>

        <TabsContent value="histograms">
          <MetricsGrid>
            {Object.entries(metrics.histograms || {}).map(([key, value]) => (
              <MetricCard
                key={value.key}
                title={value.key}
                description={value.description}
              >
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <MetricValue
                    label="Count"
                    value={value?.count?.toLocaleString()}
                  />
                  <MetricValue label="Mean" value={value?.avg?.toFixed(2)} />
                  <MetricValue label="Min" value={value?.min?.toFixed(2)} />
                  <MetricValue label="Max" value={value?.max?.toFixed(2)} />
                </div>
                {value.value.buckets &&
                  Object.keys(value.value.buckets).length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm font-medium mb-2">Distribution</p>
                      <HistogramChart buckets={value.value.buckets} />
                    </div>
                  )}
              </MetricCard>
            ))}
          </MetricsGrid>
        </TabsContent>

        <TabsContent value="gauges">
          <MetricsGrid>
            {Object.entries(metrics.gauges || {}).map(([key, value]) => (
              <MetricCard
                key={key}
                title={formatMetricName(key)}
                description="Current value"
              >
                <div className="grid grid-cols-1 gap-2">
                  <MetricValue
                    label="Value"
                    value={
                      typeof value === 'number'
                        ? value.toLocaleString()
                        : JSON.stringify(value)
                    }
                    large
                  />
                </div>
              </MetricCard>
            ))}
          </MetricsGrid>
        </TabsContent>

        <TabsContent value="counters">
          <MetricsGrid>
            {Object.entries(metrics.counters || {}).map(([key, value]) => (
              <MetricCard
                key={key}
                title={formatMetricName(key)}
                description="Accumulated count"
              >
                <div className="grid grid-cols-1 gap-2">
                  <MetricValue
                    label="Count"
                    value={value.toLocaleString()}
                    large
                  />
                </div>
              </MetricCard>
            ))}
          </MetricsGrid>
        </TabsContent>

        <TabsContent value="timers">
          <MetricsGrid>
            {Object.entries(metrics.timers || {}).map(([key, value]) => (
              <MetricCard
                key={key}
                title={formatMetricName(key)}
                description="Query timing statistics"
              >
                <div className="grid grid-cols-2 gap-2">
                  <MetricValue
                    label="Avg Time"
                    value={`${formatTime(value.mean)}ms`}
                  />
                  <MetricValue
                    label="Count"
                    value={value.count.toLocaleString()}
                  />
                  <MetricValue
                    label="p95"
                    value={`${formatTime(value.p95)}ms`}
                  />
                  <MetricValue
                    label="Max"
                    value={`${formatTime(value.max)}ms`}
                  />
                </div>
              </MetricCard>
            ))}
          </MetricsGrid>
        </TabsContent>

        <TabsContent value="meters">
          <MetricsGrid>
            {Object.entries(metrics.meters || {}).map(([key, value]) => (
              <MetricCard
                key={key}
                title={formatMetricName(key)}
                description="Request rates"
              >
                <div className="grid grid-cols-2 gap-2">
                  <MetricValue
                    label="Count"
                    value={value.count.toLocaleString()}
                  />
                  <MetricValue
                    label="Mean Rate"
                    value={`${value.mean_rate.toFixed(2)}/s`}
                  />
                  <MetricValue
                    label="1m Rate"
                    value={`${value.m1_rate.toFixed(2)}/s`}
                  />
                  <MetricValue
                    label="5m Rate"
                    value={`${value.m5_rate.toFixed(2)}/s`}
                  />
                </div>
              </MetricCard>
            ))}
          </MetricsGrid>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper components
function MetricsGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-6">
      {children}
    </div>
  );
}

function MetricCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-md">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function MetricValue({
  label,
  value,
  large = false,
}: {
  label: string;
  value: string | number;
  large?: boolean;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`font-semibold ${large ? 'text-2xl' : 'text-base'}`}>
        {value}
      </span>
    </div>
  );
}

// Helper functions
function formatMetricName(name: string): string {
  return name
    .replace(/prisma\.(.*)/g, '$1')
    .split('.')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatTime(milliseconds: number): string {
  return milliseconds.toFixed(2);
}

// Histogram Chart Component
function HistogramChart({
  buckets,
}: {
  buckets: Record<number, [number, number]>;
}) {
  // Convert record to array of [bound, count] pairs and sort by bound
  const bucketEntries = Object.values(buckets);
  // .map(([bound, count]) => [Number(bound), count])
  // .sort((a, b) => (a[0] as number) - (b[0] as number));

  // Filter out zero counts to simplify the chart (optional)
  // const nonZeroBuckets = bucketEntries.filter(([_, count]) => count > 0);
  const chartData = {
    labels: bucketEntries.map((bound: [number, number]) => {
      return `≤${bound[0]}`;
    }),
    datasets: [
      {
        label: 'Count',
        data: bucketEntries.map((count: [number, number]) => count[1]),
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        borderColor: 'rgba(53, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Count',
        },
        ticks: {
          precision: 0,
        },
      },
      x: {
        title: {
          display: true,
          text: 'Duration (ms)',
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title: function (tooltipItems: any) {
            return `≤${tooltipItems[0].label} ms`;
          },
          label: function (context: any) {
            return `Count: ${context.raw}`;
          },
        },
      },
    },
  };

  return (
    <div style={{ height: '200px' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}

// No longer needed since we're formatting directly in the chart component

function LoadingSkeleton() {
  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex justify-between items-center">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-6 w-40" />
      </div>

      <Skeleton className="h-12 w-full mb-6" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-6">
        {Array(6)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="border rounded-lg p-4">
              <Skeleton className="h-6 w-48 mb-2" />
              <Skeleton className="h-4 w-32 mb-4" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-5 w-24" />
                </div>
                <div>
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <div>
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-5 w-28" />
                </div>
                <div>
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
              <Skeleton className="h-40 w-full mt-4" />
            </div>
          ))}
      </div>
    </div>
  );
}
