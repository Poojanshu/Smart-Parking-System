# 🚗 Smart Parking System using Arduino

## 📌 Project Overview

The **Smart Parking System** is an intelligent parking management solution designed to automate vehicle entry and parking slot monitoring. The system uses an **Ultrasonic Sensor** to detect approaching vehicles and automatically opens a **Servo Motor Gate** when space is available. LEDs indicate parking slot status, helping drivers quickly identify vacant spaces.

This project demonstrates the practical application of **IoT, Embedded Systems, and Automation** concepts in modern parking management.

---

## 🎯 Objectives

* Automate parking gate operation.
* Detect vehicle presence using sensors.
* Display parking slot availability.
* Reduce human intervention in parking management.
* Improve parking efficiency and user experience.

---

## 🛠 Components Used

| Component                   | Quantity    |
| --------------------------- | ----------- |
| Arduino UNO                 | 1           |
| Ultrasonic Sensor (HC-SR04) | 1           |
| Servo Motor (SG90)          | 1           |
| LEDs (Red & Green)          | 2           |
| Resistors (220Ω)            | 2           |
| Jumper Wires                | As Required |
| Breadboard                  | 1           |
| LCD Display (Optional)      | 1           |
| Power Supply                | 1           |

---

## ⚙️ Working Principle

### Vehicle Detection

The ultrasonic sensor continuously measures the distance in front of the parking gate.

### Gate Opening

When a vehicle is detected within the predefined distance range:

* The servo motor rotates.
* The parking gate opens automatically.

### Parking Status Indication

* 🟢 **Green LED ON** → Parking slot available.
* 🔴 **Red LED ON** → Parking slot occupied.

### Gate Closing

After a predefined delay, the servo motor returns to its original position, automatically closing the gate.

---

## 🔌 Circuit Connections

### Ultrasonic Sensor

| HC-SR04 Pin | Arduino Pin    |
| ----------- | -------------- |
| VCC         | 5V             |
| GND         | GND            |
| TRIG        | Digital Pin 9  |
| ECHO        | Digital Pin 10 |

### Servo Motor

| Servo Wire | Arduino Pin   |
| ---------- | ------------- |
| Signal     | Digital Pin 6 |
| VCC        | 5V            |
| GND        | GND           |

### LEDs

| LED       | Arduino Pin   |
| --------- | ------------- |
| Green LED | Digital Pin 2 |
| Red LED   | Digital Pin 3 |

---

## 💻 Software Used

* Arduino IDE
* Proteus Design Suite (Simulation)
* Embedded C Programming

---

## 🚀 Features

✅ Automatic vehicle detection

✅ Automatic gate opening and closing

✅ Parking slot availability indication

✅ Low-cost implementation

✅ Easy to install and maintain

✅ Suitable for malls, offices, colleges, and residential societies

---

## 📊 System Flow

1. Start System
2. Ultrasonic Sensor monitors vehicle distance
3. Vehicle detected?

   * No → Continue monitoring
   * Yes → Open gate
4. Green LED indicates available slot
5. Vehicle enters parking area
6. Gate closes automatically
7. Update parking status

---

## 📷 Project Demonstration

### Gate Closed

* No vehicle detected
* Servo at 0°

### Vehicle Detected

* Ultrasonic sensor senses vehicle
* Servo rotates to 90°
* Gate opens automatically

### Vehicle Entered

* Servo returns to 0°
* Gate closes automatically

---

## 🎓 Learning Outcomes

Through this project, I learned:

* Arduino Programming
* Sensor Interfacing
* Servo Motor Control
* Embedded System Design
* Circuit Simulation using Proteus
* Automation Techniques

---

## 🔮 Future Enhancements

* Multiple parking slot monitoring
* LCD display for available spaces
* IoT-based remote monitoring
* Mobile application integration
* RFID-based vehicle authentication
* Cloud database for parking records

---

## 📚 Applications

* Shopping Malls
* Smart Cities
* Corporate Offices
* Educational Institutions
* Airports
* Residential Complexes

---

## 👨‍💻 Author

**Poojanshu Sharma**

Electronics & Communication Engineering Student

Passionate about Embedded Systems, IoT, Automation, and Smart Technologies.

---

## ⭐ If you found this project useful

Please consider giving this repository a **Star ⭐** and sharing it with others.

~ Poojanshu
