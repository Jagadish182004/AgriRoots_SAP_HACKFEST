<?php
session_start();
header('Content-Type: application/json');

// Enable error reporting for debugging (remove in production)
error_reporting(E_ALL);
ini_set('display_errors', 1);

try {
    // Database connection (same as auth.php)
    $host = "localhost";
    $dbname = "wampadmin";
    $user = "root";
    $pass = "root";

    $conn = new mysqli($host, $user, $pass, $dbname);
    if ($conn->connect_error) {
        throw new Exception("DB connection failed: " . $conn->connect_error);
    }

    // Check if user is logged in
    if (!isset($_SESSION['username'])) {
        echo json_encode([
            "error" => "User not logged in",
            "debug" => "No session username found",
            "session_data" => $_SESSION
        ]);
        exit();
    }

    $username = $_SESSION['username'];

    // Fetch user data from users_register table
    $stmt = $conn->prepare("SELECT username, email FROM users_register WHERE username = ?");
    if (!$stmt) {
        throw new Exception("Prepare failed: " . $conn->error);
    }
    
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $user_data = $result->fetch_assoc();
        
        // Get last login time from users_login table (check if column exists)
        $last_login = "Just now";
        $check_column = $conn->query("SHOW COLUMNS FROM users_login LIKE 'login_time'");
        
        if ($check_column->num_rows > 0) {
            $login_stmt = $conn->prepare("SELECT login_time FROM users_login WHERE username = ? ORDER BY login_time DESC LIMIT 1");
            if ($login_stmt) {
                $login_stmt->bind_param("s", $username);
                $login_stmt->execute();
                $login_result = $login_stmt->get_result();
                
                if ($login_result->num_rows > 0) {
                    $login_data = $login_result->fetch_assoc();
                    if ($login_data['login_time']) {
                        $last_login = date('M j, Y g:i A', strtotime($login_data['login_time']));
                    }
                }
                $login_stmt->close();
            }
        }
        
        // Get registration date
        $registration_date = date('Y');
        $check_created = $conn->query("SHOW COLUMNS FROM users_register LIKE 'created_at'");
        
        if ($check_created->num_rows > 0) {
            $reg_stmt = $conn->prepare("SELECT created_at FROM users_register WHERE username = ?");
            if ($reg_stmt) {
                $reg_stmt->bind_param("s", $username);
                $reg_stmt->execute();
                $reg_result = $reg_stmt->get_result();
                
                if ($reg_result->num_rows > 0) {
                    $reg_data = $reg_result->fetch_assoc();
                    if ($reg_data['created_at']) {
                        $registration_date = date('Y', strtotime($reg_data['created_at']));
                    }
                }
                $reg_stmt->close();
            }
        }
        
        // Return user data as JSON
        echo json_encode([
            "success" => true,
            "username" => $user_data['username'],
            "email" => $user_data['email'],
            "last_login" => $last_login,
            "registration_date" => $registration_date,
            "status" => "online"
        ]);
        
    } else {
        echo json_encode([
            "error" => "User not found in database",
            "debug" => "Username: " . $username,
            "query_result" => "No rows returned"
        ]);
    }

    $stmt->close();
    $conn->close();
    
} catch (Exception $e) {
    echo json_encode([
        "error" => "Server error: " . $e->getMessage(),
        "debug" => "Exception caught",
        "file" => $e->getFile(),
        "line" => $e->getLine()
    ]);
}
?>