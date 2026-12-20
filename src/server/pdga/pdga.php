<?php
header('Content-Type: application/json');

$rawStateJson = file_get_contents('php://input');
$decodedStateJson = json_decode($rawStateJson, true);

if (empty($decodedStateJson['abbr'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing state abbreviation']);
    exit;
}

$loginUrl = "https://api.pdga.com/services/json/user/login";
$logindata = require __DIR__ . '/config.php';
$allCourses = [];
$limit = 200;
$offset = 0;
$jsonlogindata = json_encode($logindata);

// Shared browser-like cURL options to avoid Cloudflare blocks
$browserUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// 1. Check for a cached PDGA session cookie (valid for 1 hour)
$cacheFile = __DIR__ . '/pdga_session_cache.txt';
$sessionCookie = null;
if (is_readable($cacheFile) && (time() - filemtime($cacheFile) < 3600)) {
    $sessionCookie = trim(file_get_contents($cacheFile));
}

// 2. Only log in if there is no valid cached session
if (empty($sessionCookie)) {
    $ch = curl_init($loginUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $jsonlogindata,
        CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_2_0,
        CURLOPT_USERAGENT => $browserUserAgent,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'Accept-Language: en-US,en;q=0.9',
            'Origin: https://pdga.com',
            'Referer: https://pdga.com',
            'Content-Length: ' . strlen($jsonlogindata)
        ]
    ]);

    // 3. Execute the request and capture the status code
    $loginresponse = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    // 4. Handle connection-level cURL errors
    if (curl_errno($ch)) {
        $curlErr = curl_error($ch);
        curl_close($ch);
        http_response_code(500);
        echo json_encode(['error' => $curlErr]);
        exit;
    }
    curl_close($ch);

    // Decode the JSON response BEFORE checking its fields
    $authData = json_decode($loginresponse, true);

    if ($httpCode !== 200 || empty($authData['session_name']) || empty($authData['sessid'])) {
        http_response_code(401);
        echo json_encode([
            'error' => 'PDGA login failed',
            'status' => $httpCode,
            'raw_body' => substr($loginresponse, 0, 500)
        ]);
        exit;
    }

    // 5. Build the exact "session_name=sessid" string needed for the Cookie header
    $sessionCookie = $authData['session_name'] . '=' . $authData['sessid'];

    // 6. Save the session cookie to the cache file
    file_put_contents($cacheFile, $sessionCookie);
}

do {
    // 7. Second request: Fetch courses with matching browser headers
    $courseUrl = 'https://api.pdga.com/services/json/course?state_prov=' . $decodedStateJson['abbr'] . '&limit=' . $limit . '&offset='. $offset;

    $courseCh = curl_init($courseUrl);
    
    curl_setopt_array($courseCh, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPGET => true,
        CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_2_0,
        CURLOPT_USERAGENT => $browserUserAgent,
        CURLOPT_HTTPHEADER => [
            'Accept: application/json',
            'Accept-Language: en-US,en;q=0.9',
            'Origin: https://pdga.com',
            'Referer: https://pdga.com',
            'Cookie: ' . $sessionCookie
        ]
    ]);

    $courseResponse = curl_exec($courseCh);
    $courseHttpCode = curl_getinfo($courseCh, CURLINFO_HTTP_CODE);

    if (curl_errno($courseCh)) {
        $courseCurlErr = curl_error($courseCh);
        curl_close($courseCh);
        http_response_code(500);
        echo json_encode(['error' => $courseCurlErr]);
        exit;
    }
    curl_close($courseCh);

    if ($courseHttpCode !== 200) {
        if (($courseHttpCode === 401 || $courseHttpCode === 403) && file_exists($cacheFile)) {
            unlink($cacheFile);
        }
        http_response_code($courseHttpCode);
        echo $courseResponse;
        exit;
    }

    $decoded = json_decode($courseResponse, true);

    // 8. Extract the 'courses' array from PDGA's response object
    $batch = isset($decoded['courses']) && is_array($decoded['courses']) ? $decoded['courses'] : [];

    // 9. Merge into the full courses array
    $batchCount = count($batch);
    $allCourses = array_merge($allCourses, $batch);

    // 10. Advance offset if there are more than 200 courses
    $offset += $limit;
} while ($batchCount === $limit);

// 11. Return a clean JSON object with the exact { "allCourses": [...] } shape
http_response_code(200);
echo json_encode(['allCourses' => $allCourses]);
