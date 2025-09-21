<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class IoTDashboardController extends Controller
{
    /**
     * Display the welcome page for the IoT dashboard.
     *
     * @return \Illuminate\View\View
     */
    public function welcome()
    {
        return view('iot.welcome');
    }

    /**
     * Display the IoT dashboard.
     *
     * @return \Illuminate\View\View
     */
    public function index()
    {
        return view('iot.dashboard');
    }

    /**
     * Fetch data from ThingSpeak API.
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function fetchData(Request $request)
    {
        $channelId = '3083437';
        $apiKey = '09FUMNWZ761E8KF7';

        try {
            $response = Http::get("https://api.thingspeak.com/channels/{$channelId}/feeds.json", [
                'api_key' => $apiKey,
                'results' => $request->input('results', 100),
                'start' => $request->input('start'),
                'end' => $request->input('end'),
            ]);

            return response()->json($response->json());
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch data from ThingSpeak: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Get the latest sensor readings.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function latestReadings()
    {
        $channelId = '3083437';
        $apiKey = '09FUMNWZ761E8KF7';

        try {
            $response = Http::get("https://api.thingspeak.com/channels/{$channelId}/feeds/last.json", [
                'api_key' => $apiKey,
            ]);

            return response()->json($response->json());
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch latest readings: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Export data as CSV.
     *
     * @param Request $request
     * @return \Symfony\Component\HttpFoundation\StreamedResponse
     */
    public function exportCsv(Request $request)
    {
        $channelId = '3083437';
        $apiKey = '09FUMNWZ761E8KF7';

        try {
            $params = [
                'api_key' => $apiKey,
                'results' => $request->input('results', 1000),
            ];

            if ($request->has('start')) {
                $params['start'] = $request->input('start');
            }

            if ($request->has('end')) {
                $params['end'] = $request->input('end');
            }

            $response = Http::get("https://api.thingspeak.com/channels/{$channelId}/feeds.json", $params);
            $data = $response->json();

            if (!isset($data['feeds']) || !is_array($data['feeds'])) {
                return response()->json(['error' => 'Invalid data format received'], 500);
            }

            $filename = 'iot_sensor_data_' . date('Y-m-d_H-i-s') . '.csv';

            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
                'Pragma' => 'no-cache',
                'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
                'Expires' => '0'
            ];

            $callback = function() use ($data) {
                $file = fopen('php://output', 'w');

                // Add CSV headers
                fputcsv($file, ['Timestamp', 'Battery (V)', 'Temperature (°C)', 'Humidity (%)', 'Motion']);

                // Add data rows
                foreach ($data['feeds'] as $row) {
                    fputcsv($file, [
                        $row['created_at'],
                        $row['field1'] ?? 'N/A',
                        $row['field2'] ?? 'N/A',
                        $row['field3'] ?? 'N/A',
                        $row['field4'] ?? 'N/A'
                    ]);
                }

                fclose($file);
            };

            return response()->stream($callback, 200, $headers);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to export data: ' . $e->getMessage()], 500);
        }
    }
}
