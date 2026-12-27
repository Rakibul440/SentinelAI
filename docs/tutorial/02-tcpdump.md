# SentinelAI Gateway Monitoring – Tutorial 02

# TCPDUMP + LIBPCAP: Packet Capture & Network Inspection

**Level:** Beginner → Intermediate  
**Platform:** Ubuntu / Debian Linux  
**Language:** Linux commands + Python  
**Project:** SentinelAI Agent

### What you'll learn

By the end of this tutorial, you'll understand:

1. What packet capturing actually means.
2. How TCPDUMP and LIBPCAP work.
3. How to capture live network traffic.
4. How to inspect packet headers.
5. How to filter specific traffic.
6. How to save and analyze packet captures.
7. How to combine `tcpdump`, `iproute2` and `ss`.
8. How to build a basic packet-monitoring component for SentinelAI.

We'll also build practical programs in separate files.

---

# PART 1 – Understanding the Fundamentals

## 1. What is packet capturing?

Let's start with a simple example.

Suppose someone opens your website:

```text
https://example.com
```

Your computer communicates with the website's server through network packets.

A simplified communication looks like this:

```text
       YOUR COMPUTER
              |
              |
         NETWORK
              |
       +------+------+
       |             |
    REQUEST        RESPONSE
       |             |
       v             v
   WEB SERVER    YOUR COMPUTER
```

When data travels through a network, it is divided into packets.

A packet contains information such as:

- Source IP address.
- Destination IP address.
- Source port.
- Destination port.
- Protocol.
- TCP flags, if TCP is used.
- Payload (the actual transmitted data).

**Packet capturing** means observing these packets as they travel through a network interface.

For SentinelAI, packet capturing is important because we want to understand network activity before deciding whether it is suspicious.

## 2. What are TCPDUMP and LIBPCAP?

These two are closely related but serve different purposes.

### TCPDUMP

tcpdump is a command-line packet analyzer.

It allows us to:

- Capture packets.
- Filter traffic.
- Display packet information.
- Save captured packets.
- Read previously captured packets.

Example:

```bash
sudo tcpdump -i wlp2s0
```

This captures traffic on your Wi-Fi interface.

### LIBPCAP

libpcap is a packet capture library.

It provides APIs that applications can use to capture network traffic.

For example:

```text
Python Application
        |
        v
   LIBPCAP API
        |
        v
 Linux Packet Capture
        |
        v
   Network Interface
```

TCPDUMP itself uses libpcap.

Other applications can also use libpcap to implement their own packet capture functionality.

### Difference

| TCPDUMP                       | LIBPCAP                               |
| ----------------------------- | ------------------------------------- |
| Command-line tool             | Programming library                   |
| Ready-to-use application      | Used by developers                    |
| Captures and displays packets | Provides packet capture APIs          |
| Saves PCAP files              | Supports packet capture and filtering |

**For SentinelAI:** We'll initially learn packet capture using tcpdump. Later, we'll integrate packet capture into our Python application using a libpcap binding.

---

# PART 2 – Installation

## 3. Install the required tools

Open your Ubuntu terminal.

Update package information:

```bash
sudo apt update
```

Install tcpdump:

```bash
sudo apt install tcpdump -y
```

Install libpcap development libraries:

```bash
sudo apt install libpcap-dev -y
```

Install Wireshark's command-line utilities:

```bash
sudo apt install tshark -y
```

Install curl:

```bash
sudo apt install curl -y
```

Check tcpdump:

```bash
tcpdump --version
```

Check libpcap:

```bash
pkg-config --modversion libpcap
```

Check available capture interfaces:

```bash
sudo tcpdump -D
```

Example:

```text
1. wlp2s0
2. lo
3. any
4. docker0
```

Your interface names may differ.

### What is `lo`?

`lo` is the loopback interface.

It allows applications on your machine to communicate with each other.

For example:

```text
127.0.0.1
```

We'll use this interface extensively in our practicals.

---

# PART 3 – Understanding TCPDUMP

## 4. Your first packet capture

Run:

```bash
sudo tcpdump -i any
```

Let's understand the command.

| Part      | Meaning                                   |
| --------- | ----------------------------------------- |
| `sudo`    | Run with elevated privileges              |
| `tcpdump` | Start packet capture                      |
| `-i`      | Select network interface                  |
| `any`     | Capture from available regular interfaces |

You should start seeing packet information.

Example:

```text
13:20:10.123456 IP 192.168.1.105.54321 > 142.250.183.14.443:
Flags [P.], seq 100:250, ack 200, win 500, length 150
```

Let's understand this output.

| Field            | Meaning                        |
| ---------------- | ------------------------------ |
| `13:20:10`       | Packet timestamp               |
| `IP`             | IPv4 packet                    |
| `192.168.1.105`  | Source IP                      |
| `54321`          | Source port                    |
| `142.250.183.14` | Destination IP                 |
| `443`            | Destination port               |
| `Flags [P.]`     | TCP Push + ACK flags           |
| `seq`            | TCP sequence information       |
| `ack`            | TCP acknowledgment information |
| `length 150`     | TCP payload length             |

Stop capturing:

```text
CTRL + C
```

TCPDUMP will display a capture summary.

It can include:

- Packets captured.
- Packets received by filter.
- Packets dropped by kernel.

These statistics are useful when evaluating capture reliability.

**Important:** `-i any` is convenient for initial learning, but it can show duplicate observations or different link-layer representations. For precise analysis, select a specific interface.

---

## 5. Capture traffic from a specific interface

First, identify your interface:

```bash
ip -br link
```

Example:

```text
lo       UNKNOWN
wlp2s0   UP
docker0  DOWN
```

Now capture traffic from Wi-Fi:

```bash
sudo tcpdump -i wlp2s0
```

Replace `wlp2s0` with your actual interface.

### Why specify an interface?

Imagine your Linux machine has:

- Wi-Fi.
- Ethernet.
- Docker.
- Loopback.

If you want to monitor traffic on Wi-Fi, you should capture from Wi-Fi.

This is important for SentinelAI because users should be able to select their monitoring interface through the GUI.

---

# PART 4 – TCPDUMP OPTIONS

## 6. Important commands you must know

Let's explore the most useful tcpdump options.

### A. Display numeric IP addresses

```bash
sudo tcpdump -n -i any
```

`-n` prevents hostname resolution.

Why is this useful?

Without `-n`, tcpdump may try to resolve IP addresses into hostnames.

This creates additional lookup activity and makes output slower or less predictable.

For security monitoring, numeric addresses are generally preferable.

### B. Capture only 10 packets

```bash
sudo tcpdump -i any -c 10
```

`-c 10` means stop after capturing 10 matching packets.

Useful when testing.

### C. Display detailed packet information

```bash
sudo tcpdump -i any -v
```

For more details:

```bash
sudo tcpdump -i any -vv
```

For maximum verbosity:

```bash
sudo tcpdump -i any -vvv
```

### D. Display packet contents in ASCII

```bash
sudo tcpdump -i lo -A
```

`-A` displays packet payload in ASCII where possible.

This is useful when inspecting unencrypted HTTP traffic.

### E. Display hexadecimal and ASCII contents

```bash
sudo tcpdump -i lo -X
```

Why hexadecimal?

Some packet contents are binary rather than readable text.

Hexadecimal representation helps inspect those bytes.

### F. Capture only packet headers

```bash
sudo tcpdump -i any -s 96
```

`-s` controls the snapshot length.

Here, tcpdump captures up to 96 bytes per packet.

This can reduce storage and avoid collecting unnecessary payload data, although it may truncate headers or useful fields depending on the packet format and encapsulation.

### G. Disable hostname and port-name resolution

```bash
sudo tcpdump -nn -i any
```

This is particularly useful for automated monitoring.

---

# PART 5 – UNDERSTANDING PACKET FILTERS

This is one of the most important sections.

Imagine your server receives thousands of packets every minute.

You don't always need to capture everything.

Sometimes you only need:

- SSH traffic.
- HTTP traffic.
- HTTPS traffic.
- Traffic from a specific IP.
- TCP packets.
- ICMP packets.

This is where BPF capture filters come in.

BPF stands for Berkeley Packet Filter.

LIBPCAP provides a filter-expression language that tcpdump uses to select packets.

## 7. Capture traffic using protocol filters

### Capture TCP traffic

```bash
sudo tcpdump -i any tcp
```

### Capture UDP traffic

```bash
sudo tcpdump -i any udp
```

### Capture ICMP traffic

```bash
sudo tcpdump -i any icmp
```

ICMP is commonly used by tools such as ping.

### Capture IPv4 traffic

```bash
sudo tcpdump -i any ip
```

### Capture IPv6 traffic

```bash
sudo tcpdump -i any ip6
```

## 8. Capture traffic using port filters

### HTTP traffic

```bash
sudo tcpdump -i any port 80
```

### HTTPS traffic

```bash
sudo tcpdump -i any port 443
```

### SSH traffic

```bash
sudo tcpdump -i any port 22
```

### Traffic on port 8080

```bash
sudo tcpdump -i any port 8080
```

Why is this useful?

Suppose SentinelAI is protecting a web server.

We can monitor traffic associated with its HTTP/HTTPS services.

However, remember that capturing port 443 does not reveal the decrypted HTTPS request body. TLS encryption protects that content.

## 9. Capture traffic using IP filters

### Capture traffic from a particular IP

```bash
sudo tcpdump -i any src host 192.168.1.105
```

`src host` means source IP.

### Capture traffic going to a particular IP

```bash
sudo tcpdump -i any dst host 192.168.1.105
```

### Capture traffic involving a particular IP

```bash
sudo tcpdump -i any host 192.168.1.105
```

### Capture traffic from a particular network

```bash
sudo tcpdump -i any net 192.168.1.0/24
```

This captures matching traffic involving that network.

## 10. Combine filters

Now let's combine multiple conditions.

### SSH traffic

```bash
sudo tcpdump -i any 'tcp port 22'
```

### HTTP and HTTPS traffic

```bash
sudo tcpdump -i any 'tcp port 80 or tcp port 443'
```

### TCP traffic from a particular IP

```bash
sudo tcpdump -i any 'tcp and src host 192.168.1.105'
```

### Traffic excluding SSH

```bash
sudo tcpdump -i any 'not port 22'
```

### Incoming SYN packets

```bash
sudo tcpdump -i any 'tcp[tcpflags] & tcp-syn != 0'
```

This filter matches TCP packets with the SYN flag set.

It includes both connection initiations and SYN-ACK responses.

To match initial SYN packets without ACK:

```bash
sudo tcpdump -i any 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'
```

This is particularly useful for studying connection attempts.

**SentinelAI application:** We can use packet filters to reduce unnecessary capture and focus on traffic relevant to our detection requirements.

The complete filter syntax is documented in the [pcap-filter manual](https://man7.org/linux/man-pages/man7/pcap-filter.7.html).

---

# PART 6 – UNDERSTANDING PACKET HEADERS

## 11. What information exists inside a packet?

Let's understand a simplified Ethernet + IPv4 + TCP packet.

```text
+--------------------------------+
|       Ethernet Header          |
+--------------------------------+
|       IPv4 Header              |
+--------------------------------+
|       TCP Header               |
+--------------------------------+
|       TCP Payload              |
+--------------------------------+
```

### Ethernet Header

Contains:

- Source MAC address.
- Destination MAC address.
- Ethernet type.

### IPv4 Header

Contains:

- Source IP.
- Destination IP.
- TTL.
- Protocol.
- Total length.

### TCP Header

Contains:

- Source port.
- Destination port.
- Sequence number.
- Acknowledgment number.
- TCP flags.
- Window size.

### TCP Payload

Contains application data.

For example, with unencrypted HTTP, it may contain:

```http
GET / HTTP/1.1
Host: localhost
```

But with HTTPS, application data is encrypted.

Also, packet captures may contain multiple layers of encapsulation, so this simple layout isn't universal.

## 12. Understanding TCP flags

TCP flags are particularly important for network security.

| Flag | Meaning                          |
| ---- | -------------------------------- |
| SYN  | Initiate connection              |
| ACK  | Acknowledge received data        |
| FIN  | Close connection normally        |
| RST  | Reset connection                 |
| PSH  | Push data to application         |
| URG  | Urgent pointer is significant    |
| ECE  | Explicit Congestion Notification |
| CWR  | Congestion Window Reduced        |

Example:

```text
Flags [S]
```

A SYN packet.

```text
Flags [S.]
```

SYN + ACK.

```text
Flags [P.]
```

PSH + ACK.

```text
Flags [F.]
```

FIN.

### Why does SentinelAI need TCP flags?

Consider a server receiving an unusually high number of initial SYN packets.

This might indicate a SYN flood attempt.

SentinelAI could:

1. Observe incoming SYN packets.
2. Identify source IP addresses.
3. Count SYN attempts over time.
4. Compare the activity against thresholds.
5. Generate a suspicious-traffic event.
6. Apply a prevention policy if justified.

A SYN packet alone is not malicious. We need traffic patterns, connection outcomes and context.

---

# PART 7 – SAVING AND READING PACKETS

## 13. Save captured packets

So far, we've displayed packets directly in the terminal.

But what if we want to analyze them later?

We can save them in PCAP format.

Run:

```bash
sudo tcpdump -i lo -w capture.pcap
```

This saves captured packets into:

```text
capture.pcap
```

Generate some local traffic in another terminal:

```bash
curl http://127.0.0.1:8080
```

Stop tcpdump using `CTRL + C`.

### What is a PCAP file?

PCAP is a file format used to store captured packet data.

It can contain:

- Packet timestamps.
- Captured packet bytes.
- Capture metadata.

These files can be inspected later using tcpdump or Wireshark.

## 14. Read an existing PCAP file

```bash
tcpdump -r capture.pcap
```

Display numeric addresses:

```bash
tcpdump -nn -r capture.pcap
```

Read only TCP packets:

```bash
tcpdump -r capture.pcap tcp
```

Read only traffic on port 8080:

```bash
tcpdump -r capture.pcap 'port 8080'
```

### Why is this useful?

Imagine SentinelAI detects suspicious network activity.

It could preserve a limited packet capture for investigation.

The Intelligence Server could receive:

```json
{
  "event_type": "suspicious_network_activity",
  "source_ip": "192.168.1.110",
  "destination_port": 8080,
  "protocol": "TCP",
  "severity": "medium"
}
```

The packet capture could be retained locally as supporting evidence.

**Privacy consideration:** PCAP files can contain sensitive information, including credentials transmitted over unencrypted protocols. SentinelAI should minimize capture, restrict file permissions and apply retention limits.

---

# PART 8 – PRACTICALS

Now let's build some useful experiments.

Each practical will be a separate file.

## 15. Practical 1 – Capture HTTP Traffic

**Objective:** Capture HTTP requests and inspect their contents.

### Step 1: Start a local HTTP server

Terminal 1:

```bash
mkdir tcpdump-lab
cd tcpdump-lab
```

Start:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Your local HTTP server is now running.

### Step 2: Start packet capture

Terminal 2:

```bash
sudo tcpdump -i lo -nn -A 'tcp port 8080'
```

### Step 3: Send an HTTP request

Terminal 3:

```bash
curl http://127.0.0.1:8080
```

Go back to Terminal 2.

You should see packet information.

Look for:

```http
GET / HTTP/1.1
Host: 127.0.0.1:8080
```

You may also see the HTTP response.

### What did we learn?

We captured actual network packets generated by an HTTP request.

We also observed that unencrypted HTTP application data can be visible in packet captures.

Stop the server and tcpdump using `CTRL + C`.

---

## 16. Practical 2 – Capture SSH Connection Attempts

**Objective:** Observe SSH-related network traffic.

First, check whether SSH is running:

```bash
sudo ss -tulnp | grep ':22'
```

If the SSH server isn't installed:

```bash
sudo apt install openssh-server -y
```

Start it:

```bash
sudo systemctl start ssh
```

Now capture SSH traffic:

```bash
sudo tcpdump -i any -nn 'tcp port 22'
```

In another terminal:

```bash
ssh localhost
```

You should see traffic on port 22.

You can also combine the capture with:

```bash
ss -tn state established
```

This helps compare packet-level observations with socket-level connection information.

**SentinelAI application:** This is useful for understanding how SSH network activity relates to host authentication logs.

---

## 17. Practical 3 – Detect Repeated Connection Attempts

Here we'll create a simple controlled experiment.

We'll generate repeated TCP connection attempts against a local HTTP server.

This is harmless test traffic, not a real attack.

### Terminal 1: Start HTTP server

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

### Terminal 2: Capture SYN packets

```bash
sudo tcpdump -i lo -nn 'tcp dst port 8080 and (tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn)'
```

### Terminal 3: Generate repeated connections

```bash
for i in $(seq 1 10)
do
    curl -s http://127.0.0.1:8080 > /dev/null
    sleep 1
done
```

Observe Terminal 2.

You should see initial TCP connection attempts.

### Now inspect using ss

```bash
ss -tan
```

You can compare:

- SYN packets observed by tcpdump.
- Established connections observed by ss.
- Listening service observed by ss.

This demonstrates an important concept:

**TCPDUMP observes packets, while SS observes socket information.**

They provide different views of the same networking activity.

---

# PART 9 – BUILDING A SENTINELAI COMPONENT

Now let's implement something useful for your project.

We'll create a basic packet capture utility using Python.

Initially, we'll use `tcpdump` as the capture backend.

Later, we'll replace or extend this with direct libpcap integration.

## 18. Practical 4 – SentinelAI Packet Capture Utility

Create:

```text
sentinel-packet-lab/
│
├── packet_capture.py
├── packet_analyzer.py
└── README.md
```

### File 1: packet_capture.py

```python
import subprocess
import argparse


def capture_packets(interface, count, output):

    command = [
        "sudo",
        "tcpdump",
        "-i", interface,
        "-nn",
        "-c", str(count),
        "-w", output
    ]

    print("[SentinelAI] Starting packet capture...")
    print(f"[SentinelAI] Interface: {interface}")
    print(f"[SentinelAI] Output: {output}")

    try:

        subprocess.run(command, check=True)

        print("[SentinelAI] Capture completed.")

    except subprocess.CalledProcessError as error:

        print(f"[SentinelAI] Capture failed: {error}")


def main():

    parser = argparse.ArgumentParser(
        description="SentinelAI Packet Capture Utility"
    )

    parser.add_argument(
        "--interface",
        default="lo"
    )

    parser.add_argument(
        "--count",
        type=int,
        default=100
    )

    parser.add_argument(
        "--output",
        default="sentinel_capture.pcap"
    )

    args = parser.parse_args()

    if args.count <= 0:
        parser.error("--count must be positive")

    capture_packets(
        args.interface,
        args.count,
        args.output
    )


if __name__ == "__main__":
    main()
```

### Run the program

```bash
python3 packet_capture.py --interface lo --count 50
```

Expected output:

```text
[SentinelAI] Starting packet capture...
[SentinelAI] Interface: lo
[SentinelAI] Output: sentinel_capture.pcap
```

Generate some traffic in another terminal while capture is running.

After 50 matching packets:

```text
[SentinelAI] Capture completed.
```

### File 2: packet_analyzer.py

Now let's analyze the saved capture.

```python
import subprocess
import json


def analyze_capture(filename):

    command = [
        "tcpdump",
        "-nn",
        "-tt",
        "-r",
        filename
    ]

    result = subprocess.run(
        command,
        capture_output=True,
        text=True
    )

    if result.returncode != 0:
        print("Unable to read capture file.")
        print(result.stderr)
        return

    packets = result.stdout.splitlines()

    print("\n===== SENTINELAI PACKET ANALYSIS =====")

    print(f"Total captured packets: {len(packets)}")

    for packet in packets:

        print(packet)

    print("\n===== ANALYSIS COMPLETED =====")


if __name__ == "__main__":

    analyze_capture("sentinel_capture.pcap")
```

Run:

```bash
python3 packet_analyzer.py
```

### What did we build?

We created two independent components:

| Component            | Responsibility                  |
| -------------------- | ------------------------------- |
| `packet_capture.py`  | Capture network packets         |
| `packet_analyzer.py` | Read and inspect saved captures |

This is the beginning of SentinelAI's packet monitoring pipeline.

Note that this first analyzer prints tcpdump's textual output; it doesn't yet produce structured packet events. We'll improve that when implementing direct libpcap integration.

---

# PART 10 – LIBPCAP WITH PYTHON

## 19. How will SentinelAI use libpcap directly?

Until now, we've used Python to execute tcpdump.

That is useful for learning, but a professional monitoring application should eventually integrate packet capture directly into its Python core.

The architecture will look like this:

```text
             SENTINEL AGENT
                    |
             GATEWAY MONITOR
                    |
             PACKET CAPTURE
                    |
              LIBPCAP API
                    |
             PACKET CALLBACK
                    |
             PACKET INSPECTOR
                    |
             TRAFFIC ANALYZER
                    |
             EVENT GENERATOR
                    |
              SQLITE BUFFER
```

### What is a packet callback?

A callback is a function that gets called when a packet is captured.

Conceptually:

```python
def packet_callback(packet):

    print("New packet received")

    inspect_packet(packet)
```

Instead of repeatedly executing a command, the application receives packet data through the capture library.

### What should we use in Python?

For SentinelAI, investigate these options:

| Library          | Purpose                            |
| ---------------- | ---------------------------------- |
| `python-libpcap` | Python bindings for libpcap        |
| `pcapy-ng`       | Python interface to packet capture |
| Scapy            | Packet dissection and manipulation |
| PyShark          | Python interface to TShark         |

My recommendation:

**Learn libpcap concepts first, then use Scapy for your initial Python packet-inspection prototype.**

Later, we can evaluate a direct libpcap binding for a more controlled production capture loop.

Don't integrate all four libraries into SentinelAI. That would create unnecessary complexity.

---

# PART 11 – COMBINING EVERYTHING WE LEARNED

Now let's connect the previous `iproute2 + ss` tutorial with this one.

This is the most relevant part for SentinelAI.

## 20. Understanding the difference between all three

| Tool            | Information collected                                   |
| --------------- | ------------------------------------------------------- |
| iproute2        | Interfaces, addresses, routes and network configuration |
| ss              | Sockets, listening ports and connection states          |
| tcpdump/libpcap | Actual packets travelling through interfaces            |

Think of this example:

A remote machine sends a request to your server.

**iproute2 tells us:**

Which network interface and IP address the server uses.

**ss tells us:**

Which applications are listening and which socket connections exist.

**tcpdump tells us:**

What packets are arriving and leaving.

Together, these give SentinelAI a much better understanding of network activity.

## 21. Final practical – SentinelAI Live Network Observer

Let's create a small experiment combining all three.

### Step 1: Project structure

```text
sentinel-live-observer/
│
├── main.py
│
├── monitoring/
│   ├── interface_monitor.py
│   ├── connection_monitor.py
│   └── packet_monitor.py
│
└── README.md
```

### Step 2: interface_monitor.py

```python
import subprocess
import json


def get_interfaces():

    result = subprocess.run(
        ["ip", "-j", "addr", "show"],
        capture_output=True,
        text=True,
        check=True
    )

    interfaces = json.loads(result.stdout)

    for interface in interfaces:

        print(f"\nInterface: {interface['ifname']}")

        print(f"State: {interface['operstate']}")

        for address in interface.get("addr_info", []):

            print(
                f"{address['family']}: {address['local']}"
            )
```

### Step 3: connection_monitor.py

```python
import subprocess


def get_connections():

    result = subprocess.run(
        ["ss", "-H", "-t", "-u", "-n"],
        capture_output=True,
        text=True,
        check=True
    )

    print("\n===== ACTIVE SOCKETS =====")

    print(result.stdout)
```

### Step 4: packet_monitor.py

```python
import subprocess


def capture_packets(interface):

    command = [
        "sudo",
        "tcpdump",
        "-l",
        "-n",
        "-i", interface,
        "-c", "20"
    ]

    print("\n===== LIVE PACKET MONITOR =====")

    process = subprocess.Popen(
        command,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        text=True
    )

    try:

        for packet in process.stdout:
            print(packet.strip())

    finally:

        process.terminate()
        process.wait()
```

### Step 5: main.py

```python
from monitoring.interface_monitor import get_interfaces
from monitoring.connection_monitor import get_connections
from monitoring.packet_monitor import capture_packets


def main():

    print("================================")
    print("       SENTINELAI OBSERVER")
    print("================================")

    print("\n[1] NETWORK DISCOVERY")

    get_interfaces()

    print("\n[2] CONNECTION MONITORING")

    get_connections()

    print("\n[3] PACKET MONITORING")

    interface = input("\nEnter interface name: ")

    capture_packets(interface)


if __name__ == "__main__":
    main()
```

Run from the project root:

```bash
python3 main.py
```

Generate traffic while packet monitoring is running.

For example:

```bash
curl http://example.com
```

Or use the local HTTP server from Practical 1.

**Note:** This is a learning prototype, not yet a production monitoring service. The capture subprocess needs proper privilege management, lifecycle handling and error reporting before integration into SentinelAI.

---

# PART 12 – WHAT WE HAVE LEARNED FOR SENTINELAI

Let's map our knowledge to the actual project.

| Learning            | SentinelAI usage                         |
| ------------------- | ---------------------------------------- |
| Interface discovery | Identify monitoring interfaces           |
| Packet capture      | Observe incoming/outgoing traffic        |
| IP filtering        | Focus on particular source/destination   |
| Port filtering      | Monitor relevant services                |
| TCP flags           | Analyze connection behavior              |
| Packet headers      | Extract network metadata                 |
| PCAP storage        | Preserve selected investigation evidence |
| Live capture        | Generate real-time network events        |
| Packet analysis     | Prepare data for threat detection        |

## Proposed Gateway Monitoring Architecture

```text
                  SENTINEL AGENT
                         |
                  GATEWAY MONITOR
                         |
              +----------+----------+
              |                     |
       INTERFACE MONITOR      PACKET CAPTURE
              |                     |
          iproute2              libpcap
              |                     |
              |                PACKET INSPECTOR
              |                     |
              |                FLOW TRACKER
              |                     |
              |                     |
              +----------+----------+
                         |
                 CONNECTION MONITOR
                         |
                        ss
                         |
                  EVENT PROCESSOR
                         |
                  EVENT NORMALIZER
                         |
                   SQLITE BUFFER
                         |
                INTELLIGENCE SERVER
                         |
                  DETECTION ENGINE
                         |
                  RESPONSE ENGINE
                         |
                  FIREWALL ENGINE
                         |
                     nftables
```

### Important: Packet capture is not packet blocking

Remember this distinction:

- `tcpdump/libpcap` observes packets.
- Python analyzes packets.
- `nftables` enforces firewall decisions.
- NFQUEUE can pass selected packets to userspace for synchronous inspection.

We will study NFQUEUE and nftables separately.

Also, packet capture on a normal server does not automatically let us inspect or block traffic before the application receives it. The enforcement mechanism and network topology determine where prevention is possible.

---

# PART 13 – Your Assignment

Before moving to the next tutorial, complete these practicals.

| No. | Assignment                              | Expected outcome                       |
| --- | --------------------------------------- | -------------------------------------- |
| 1   | Capture packets on your Wi-Fi interface | Observe real traffic                   |
| 2   | Capture only TCP traffic                | Understand protocol filtering          |
| 3   | Capture SSH traffic                     | Understand service-specific monitoring |
| 4   | Capture HTTP requests locally           | Inspect readable payload               |
| 5   | Save packets into PCAP                  | Understand packet storage              |
| 6   | Read an existing PCAP                   | Perform offline analysis               |
| 7   | Identify TCP SYN packets                | Understand connection initiation       |
| 8   | Build SentinelAI Packet Capture Utility | Implement basic packet capture         |

### Useful documentation

- [tcpdump Manual](https://man7.org/linux/man-pages/man1/tcpdump.1.html?utm_source=chatgpt.com)
- [PCAP Filter Manual](https://man7.org/linux/man-pages/man7/pcap-filter.7.html?utm_source=chatgpt.com)
- [libpcap Documentation](https://www.tcpdump.org/manpages/pcap.3pcap.html?utm_source=chatgpt.com)
- [Wireshark Documentation](https://www.wireshark.org/docs/?utm_source=chatgpt.com)

---

## What's next?

We've now covered:

1. `iproute2 + ss` — Understanding Linux networking.
2. `tcpdump + libpcap` — Capturing and inspecting network packets.

**My recommended next tutorial:**

### nftables + Linux Firewall

We'll learn:

- How Linux firewall rules work.
- INPUT, OUTPUT and FORWARD chains.
- How to allow and block IP addresses.
- How to block specific ports.
- How to dynamically add firewall rules using Python.
- How SentinelAI can automatically block suspicious IP addresses safely.

After that, we'll study **NFQUEUE**, which will bring us closer to building actual real-time packet inspection and prevention.
