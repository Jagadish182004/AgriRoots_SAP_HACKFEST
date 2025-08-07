<?php
session_start();

$host = "localhost";
$dbname = "wampadmin";
$user = "root";
$pass = "root";

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    die("DB connection failed: " . $conn->connect_error);
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $action = $_POST['action'];

    if ($action === "register") {
        $username = $_POST['username'];
        $email = $_POST['email'];
        $password = $_POST['password'];

        // Check if username or email already exists
        $check_stmt = $conn->prepare("SELECT username FROM users_register WHERE username = ? OR email = ?");
        $check_stmt->bind_param("ss", $username, $email);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();
        
        if ($check_result->num_rows > 0) {
            echo "user_exists";
        } else {
            $stmt = $conn->prepare("INSERT INTO users_register (username, email, password) VALUES (?, ?, ?)");
            $stmt->bind_param("sss", $username, $email, $password);
            echo $stmt->execute() ? "success" : "registration_failed";
        }

    } else if ($action === "login") {
        $username = $_POST['username'];
        $password = $_POST['password'];

        $stmt = $conn->prepare("SELECT username FROM users_register WHERE username = ? AND password = ?");
        $stmt->bind_param("ss", $username, $password);
        $stmt->execute();
        $stmt->store_result();

        if ($stmt->num_rows > 0) {
            $_SESSION['username'] = $username;
            $_SESSION['logged_in'] = true; // Additional session variable
            $_SESSION['login_time'] = date('Y-m-d H:i:s');

            // Insert login record with timestamp (check if login_time column exists)
            $check_column = $conn->query("SHOW COLUMNS FROM users_login LIKE 'login_time'");
            
            if ($check_column->num_rows > 0) {
                // Column exists, use it
                $current_time = date('Y-m-d H:i:s');
                $stmt2 = $conn->prepare("INSERT INTO users_login (username, password, login_time) VALUES (?, ?, ?)");
                $stmt2->bind_param("sss", $username, $password, $current_time);
            } else {
                // Column doesn't exist, use old format
                $stmt2 = $conn->prepare("INSERT INTO users_login (username, password) VALUES (?, ?)");
                $stmt2->bind_param("ss", $username, $password);
            }
            
            $stmt2->execute();
            $stmt2->close();

            echo "login_success";
        } else {
            echo "login_failed";
        }
    }
}
?>