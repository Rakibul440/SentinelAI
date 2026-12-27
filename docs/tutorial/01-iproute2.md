# SentinelAI Gateway Monitoring – Tutorial 01
# iproute2 + ss: Linux Network Discovery & Connection Monitoring

**Level:** Beginner → Intermediate  
**Platform:** Ubuntu / Debian Linux  
**Purpose:** Learn how to inspect Linux networking and use the knowledge to build SentinelAI's Gateway Monitoring module.

---

# 1. What are iproute2 and ss?

Before building a security monitoring system, SentinelAI needs to understand the machine it's protecting.

For example:
- Which network interfaces are available?
- Which interface is connected to the internet?
- What is the machine's IP address?
- Which IP addresses are reachable?
- Which ports are open?
- Which applications are accepting connections?
- Which remote machines are connected to our system?
- Which network routes are being used?

Two important Linux tools help us answer these questions.

### iproute2

`iproute2` is a collection of Linux networking utilities.

Its primary command is:

```bash
ip
```

It helps us inspect and manage:
- Network interfaces.
- IP addresses.
- Routing tables.
- Network neighbours.
- Network statistics.
- Network namespaces.

### ss

`ss` stands for Socket Statistics.

It helps us inspect:
- Open network connections.
- Listening ports.
- TCP connections.
- UDP sockets.
- Connection states.
- Processes associated with sockets.

**Simple difference:**

| Tool | What it tells us |
|---|---|
| `ip` | How the Linux machine is connected to the network. |
| `ss` | Which applications and machines are communicating through sockets. |

Both are part of the foundation for SentinelAI's Gateway Monitoring.

---

# 2. Installation

Open your Ubuntu terminal.

First, update package information:

```bash
sudo apt update
```

Install iproute2:

```bash
sudo apt install iproute2 -y
```

Install additional networking utilities:

```bash
sudo apt install iputils-ping traceroute net-tools -y
```

Check installation:

```bash
ip -V
```

Check ss:

```bash
ss -V
```

Check available commands:

```bash
ip help
```

```bash
ss --help
```

**Note:** `ss` is normally installed as part of the iproute2 package. You don't need to install it separately.

---

# PART A: IPROUTE2

# 3. Understanding Network Interfaces

First, we need to understand what a network interface is.

A network interface is the connection point through which your computer communicates with a network.

Examples:

| Interface | Meaning |
|---|---|
| `lo` | Loopback interface |
| `eth0` | Ethernet interface |
| `enp3s0` | Ethernet interface |
| `wlan0` | Wi-Fi interface |
| `wlp2s0` | Wi-Fi interface |
| `docker0` | Docker virtual network interface |

Your interface names may be different.

### Step 1: List all network interfaces

Run:

```bash
ip link show
```

Example output:

```text
1: lo: <LOOPBACK,UP,LOWER_UP>
    mtu 65536 state UNKNOWN

2: wlp2s0: <BROADCAST,MULTICAST,UP,LOWER_UP>
    mtu 1500 state UP

3: docker0: <NO-CARRIER,BROADCAST,MULTICAST,UP>
    mtu 1500 state DOWN
```

Let's understand this output.

**`1: lo`**

This is the loopback interface.

It allows your machine to communicate with itself.

For example:

```bash
ping 127.0.0.1
```

**`2: wlp2s0`**

This is probably your Wi-Fi interface.

**`UP`**

The interface is administratively enabled.

**`LOWER_UP`**

The underlying link is operational.

**`mtu 1500`**

Maximum Transmission Unit.

It represents the maximum packet size that can be transmitted at the interface's network layer without fragmentation.

### Step 2: Show interfaces in a simple format

```bash
ip -br link
```

Example:

```text
lo       UNKNOWN
wlp2s0   UP
docker0  DOWN
```

This is useful when SentinelAI needs to display available interfaces in its GUI.

### Step 3: Inspect a particular interface

```bash
ip link show wlp2s0
```

Replace `wlp2s0` with your actual interface.

### Why is this useful for SentinelAI?

During initial configuration, SentinelAI needs to identify available network interfaces.

For example:

```text
SentinelAI Network Configuration

Available Interfaces:

1. wlp2s0 - Wi-Fi - UP
2. docker0 - Docker - DOWN

Selected Interface: wlp2s0
```

We can later implement this using Python.

---

# 4. Understanding IP Addresses

Now that we know about interfaces, let's discover their IP addresses.

### Step 1: Show all IP addresses

```bash
ip addr show
```

Short version:

```bash
ip a
```

Example:

```text
2: wlp2s0:

    inet 192.168.1.105/24

    inet6 fe80::1234:abcd/64
```

Let's understand the important information.

**`192.168.1.105`**

This is the IPv4 address assigned to your interface.

**`/24`**

This is the CIDR prefix.

It represents the network prefix length.

For IPv4, `/24` corresponds to the subnet mask:

```text
255.255.255.0
```

In this example:

```text
Network: 192.168.1.0/24
Host IP: 192.168.1.105
```

This usually means other devices on the same local subnet can communicate with your machine.

### Step 2: Show only IPv4 addresses

```bash
ip -4 addr show
```

### Step 3: Show only IPv6 addresses

```bash
ip -6 addr show
```

### Step 4: Show a particular interface's IP

```bash
ip addr show dev wlp2s0
```

### Step 5: Get a compact output

```bash
ip -br addr
```

Example:

```text
lo       UNKNOWN  127.0.0.1/8
wlp2s0   UP       192.168.1.105/24
```

### SentinelAI application

We can use this information to identify:

- Local IP address.
- Available IPv4 and IPv6 addresses.
- Network interfaces.
- Interface status.

This information will be useful when initializing Gateway Monitoring.

---

# 5. Understanding Routing Tables

This is particularly important for Gateway Monitoring.

First, understand what routing means.

Imagine:

Your computer wants to communicate with a server on the internet.

How does Linux know where to send the packet?

It checks its routing table.

The routing table contains instructions about where network traffic should go.

### Step 1: Display the routing table

```bash
ip route show
```

Short version:

```bash
ip r
```

Example:

```text
default via 192.168.1.1 dev wlp2s0

192.168.1.0/24 dev wlp2s0 proto kernel scope link
```

Let's understand it.

**Default route:**

```text
default via 192.168.1.1 dev wlp2s0
```

Meaning:

When Linux doesn't find a more specific route, it sends traffic to:

```text
192.168.1.1
```

This is usually your home router.

**Local network route:**

```text
192.168.1.0/24 dev wlp2s0
```

Meaning:

Traffic destined for this local network can be sent directly through `wlp2s0`.

### Step 2: Find the route to a particular destination

```bash
ip route get 8.8.8.8
```

Example:

```text
8.8.8.8 via 192.168.1.1 dev wlp2s0
src 192.168.1.105
```

This tells us:

- Destination IP: `8.8.8.8`
- Gateway: `192.168.1.1`
- Interface: `wlp2s0`
- Source IP: `192.168.1.105`

This command is particularly useful because it tells us how Linux intends to route traffic to a destination.

### Step 3: Display IPv4 routing only

```bash
ip -4 route
```

### Step 4: Display IPv6 routing only

```bash
ip -6 route
```

### Why is routing important for SentinelAI?

Remember our earlier discussion:

A machine doesn't automatically become a gateway simply because SentinelAI is installed on it.

We need to understand whether traffic actually passes through that machine.

Routing information helps us understand the machine's network position.

For example:

```text
Internet
   |
   v
Home Router
   |
   v
Ubuntu Server
   |
   v
Other Network
```

If Ubuntu is forwarding traffic between networks, it can potentially perform gateway monitoring.

---

# 6. Understanding Network Neighbours

A network neighbour is another device reachable on the local network.

Linux maintains a neighbour table containing information such as IP-to-MAC address mappings.

For IPv4, this is commonly associated with ARP.

For IPv6, it uses Neighbor Discovery.

### Step 1: Display neighbour information

```bash
ip neigh show
```

Example:

```text
192.168.1.1 dev wlp2s0
lladdr aa:bb:cc:dd:ee:ff
REACHABLE

192.168.1.110 dev wlp2s0
lladdr 11:22:33:44:55:66
STALE
```

Let's understand:

| Field | Meaning |
|---|---|
| `192.168.1.1` | Neighbour IP |
| `wlp2s0` | Network interface |
| `lladdr` | Link-layer address (usually MAC) |
| `REACHABLE` | Recently confirmed reachable |
| `STALE` | Entry exists, but hasn't recently been confirmed |

### Step 2: Monitor neighbour changes

```bash
ip monitor neigh
```

Now, keep this terminal open.

In another terminal, communicate with a device on your local network:

```bash
ping -c 2 192.168.1.1
```

Return to the monitoring terminal.

You may see neighbour-table updates.

**Why is this useful?**

SentinelAI can use neighbour information to understand devices on a local network.

However, neighbour discovery is not a complete device-discovery mechanism. It only shows information known to the local machine.

---

# 7. Understanding Network Statistics

Network statistics help us understand how much traffic an interface is handling.

Run:

```bash
ip -s link
```

Example:

```text
2: wlp2s0:

    RX:
        bytes  12500000
        packets 45000
        errors  0
        dropped 2

    TX:
        bytes  8500000
        packets 32000
        errors  0
        dropped 0
```

Let's understand:

| Metric | Meaning |
|---|---|
| RX | Received traffic |
| TX | Transmitted traffic |
| bytes | Total bytes |
| packets | Total packets |
| errors | Transmission/reception errors |
| dropped | Packets dropped by the interface |

### Why is this useful?

SentinelAI can periodically collect these statistics.

For example:

```text
Interface: wlp2s0

Received: 12.5 MB
Transmitted: 8.5 MB

RX Packets: 45,000
TX Packets: 32,000

RX Errors: 0
TX Errors: 0
```

This can help identify unusual traffic-volume changes.

Important: interface statistics alone cannot identify malicious traffic.

---

# PART B: SS – SOCKET STATISTICS

# 8. What is a Socket?

Before learning `ss`, we need to understand sockets.

A socket is an endpoint used by applications for network communication.

For example:

When you open a website:

1. Your browser creates a network connection.
2. Linux manages the connection using sockets.
3. The connection communicates with a remote server.

A socket can be associated with:

- IP address.
- Port number.
- Protocol.
- Connection state.

Example:

```text
Local Address: 192.168.1.105:54321

Remote Address: 142.250.183.14:443

Protocol: TCP
```

Here:

`54321` is the local port.

`443` is the remote HTTPS port.

---

# 9. Basic ss Commands

### Step 1: Show current connections

```bash
ss
```

This displays non-listening sockets by default.

### Step 2: Show all sockets

```bash
ss -a
```

`-a` means all.

### Step 3: Show listening sockets

```bash
ss -l
```

Listening sockets are particularly important for security monitoring.

They show which ports are waiting for incoming connections.

### Step 4: Show TCP sockets

```bash
ss -t
```

### Step 5: Show UDP sockets

```bash
ss -u
```

### Step 6: Show TCP and UDP sockets

```bash
ss -t -u
```

### Step 7: Show listening TCP ports

```bash
ss -t -l
```

### Step 8: Show listening TCP and UDP ports

```bash
ss -tuln
```

Let's understand the flags:

| Flag | Meaning |
|---|---|
| `-t` | TCP |
| `-u` | UDP |
| `-l` | Listening |
| `-n` | Numeric addresses and ports |

Example:

```text
Netid  State   Local Address:Port

tcp    LISTEN  0.0.0.0:22

tcp    LISTEN  127.0.0.1:5432

udp    UNCONN  0.0.0.0:5353
```

Interpretation:

- Port 22: SSH service listening on all IPv4 interfaces.
- Port 5432: PostgreSQL listening only on localhost.
- Port 5353: UDP socket.

**Security relevance:** An unexpectedly exposed listening service could increase the server's attack surface.

But an open port isn't automatically malicious.

---

# 10. Identify Which Process Owns a Port

This is one of the most useful commands for SentinelAI.

Run:

```bash
sudo ss -tulnp
```

Additional flags:

| Flag | Meaning |
|---|---|
| `-p` | Show process information |
| `-n` | Numeric output |

Example:

```text
Netid  State   Local Address:Port  Process

tcp    LISTEN  0.0.0.0:22          users:(("sshd",pid=1000))

tcp    LISTEN  127.0.0.1:5432      users:(("postgres",pid=1200))
```

Now SentinelAI can potentially identify:

- Which process owns a listening socket.
- Which port is open.
- Whether the service listens on all interfaces or localhost.
- Whether an unexpected service is listening.

This is useful for building service-exposure monitoring.

---

# 11. Understand TCP Connection States

This is very important for Gateway Monitoring.

Run:

```bash
ss -tan
```

You may encounter these TCP states:

| State | Meaning |
|---|---|
| LISTEN | Waiting for incoming connections |
| ESTAB | Connection established |
| SYN-SENT | SYN sent, waiting for response |
| SYN-RECV | SYN received, waiting to complete handshake |
| FIN-WAIT-1 | Connection closing |
| FIN-WAIT-2 | Waiting for remote side to close |
| TIME-WAIT | Waiting before fully closing |
| CLOSE-WAIT | Remote side has closed; local application hasn't finished closing |
| CLOSED | No active connection |

### Why should SentinelAI understand these states?

Consider this example:

A server receives many connection attempts.

Some connections reach `ESTAB`.

Others remain in `SYN-RECV`.

An unusually high number of half-open connections can be an indicator of suspicious activity, including SYN flooding.

However, one snapshot is not enough to classify an attack.

SentinelAI should observe connection-state counts over time and correlate them with packet-level evidence.

---

# 12. Filter Connections

Now let's learn something more useful.

Instead of displaying every connection, we can filter them.

### Show established TCP connections

```bash
ss -t state established
```

### Show listening TCP connections

```bash
ss -t state listening
```

### Show connections using SSH

```bash
ss -tn sport = :22
```

Here:

- `sport` means source port.
- `:22` means port 22.

### Show connections to destination port 443

```bash
ss -tn dport = :443
```

### Show connections to destination port 80

```bash
ss -tn dport = :80
```

### Show connections involving a particular IP

```bash
ss -tn dst 192.168.1.110
```

Replace the IP with an address relevant to your network.

These filters are useful when investigating suspicious connections.

---

# 13. Monitor Connections Continuously

Run:

```bash
watch -n 1 'ss -s'
```

What does this do?

`watch` repeatedly executes a command.

`-n 1` means every one second.

`ss -s` displays socket statistics.

You will see summary information such as:

- Total sockets.
- TCP sockets.
- UDP sockets.
- Established connections.
- Listening sockets.
- Time-wait sockets.

This is useful for observing changes while testing network applications.

---

# PART C: PRACTICALS

Now let's do something useful. We will create a small network monitoring experiment similar to what SentinelAI will eventually do.

# 14. Practical 1 – Discover Your Linux Network

Create a project directory:

```bash
mkdir sentinel-network-lab
cd sentinel-network-lab
```

Create a file:

```bash
nano network_discovery.sh
```

Add:

```bash
#!/bin/bash

echo "================================"
echo " SENTINELAI NETWORK DISCOVERY"
echo "================================"

echo ""
echo "[1] NETWORK INTERFACES"
ip -br link

echo ""
echo "[2] IP ADDRESSES"
ip -br addr

echo ""
echo "[3] ROUTING TABLE"
ip route

echo ""
echo "[4] NETWORK NEIGHBOURS"
ip neigh

echo ""
echo "[5] INTERFACE STATISTICS"
ip -s link

echo ""
echo "================================"
echo " DISCOVERY COMPLETED"
echo "================================"
```

Save the file.

Make it executable:

```bash
chmod +x network_discovery.sh
```

Run:

```bash
./network_discovery.sh
```

### What did we accomplish?

We created a basic network discovery utility.

It collects:

1. Available interfaces.
2. IP addresses.
3. Routing information.
4. Neighbour information.
5. Interface statistics.

**SentinelAI application:** This is a simplified version of what our Gateway Monitoring initialization process needs to accomplish.

---

# 15. Practical 2 – Live Connection Monitoring

Now we will monitor network connections.

Create:

```bash
nano connection_monitor.sh
```

Add:

```bash
#!/bin/bash

while true
do
    clear

    echo "================================"
    echo " SENTINELAI CONNECTION MONITOR"
    echo "================================"

    echo ""
    echo "[1] LISTENING PORTS"

    ss -tuln

    echo ""
    echo "[2] ESTABLISHED CONNECTIONS"

    ss -tn state established

    echo ""
    echo "[3] SOCKET SUMMARY"

    ss -s

    sleep 2
done
```

Make executable:

```bash
chmod +x connection_monitor.sh
```

Run:

```bash
./connection_monitor.sh
```

Now open another terminal and browse a website or make a connection.

Observe how the connection information changes.

Stop the monitoring using:

```text
CTRL + C
```

### What did we accomplish?

We created a basic live connection monitoring utility.

This demonstrates how SentinelAI could periodically collect socket information.

---

# 16. Practical 3 – Generate Test Traffic

Now let's generate some harmless test traffic.

We will create a temporary HTTP server on your Linux machine.

### Terminal 1: Start an HTTP server

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

This starts an HTTP server on:

```text
127.0.0.1:8080
```

The server is bound to loopback only, so it isn't exposed to your local network.

### Terminal 2: Check listening ports

```bash
ss -tulnp
```

You should see something similar to:

```text
tcp LISTEN 127.0.0.1:8080
```

### Terminal 3: Send an HTTP request

```bash
curl http://127.0.0.1:8080
```

Now inspect established connections:

```bash
ss -tn
```

The connection may disappear quickly because the HTTP request completes rapidly.

To observe it more easily, try repeatedly sending requests:

```bash
while true; do
    curl -s http://127.0.0.1:8080 > /dev/null
    sleep 1
done
```

Observe the monitoring terminal.

Stop the loop using `CTRL + C`.

Stop the HTTP server using `CTRL + C` as well.

### What did we accomplish?

We:

1. Started a network service.
2. Created a listening socket.
3. Generated HTTP requests.
4. Observed socket information.
5. Identified the process associated with the service.

This is a basic simulation of network activity that SentinelAI needs to understand.

---

# PART D: BUILD SOMETHING FOR SENTINELAI

Now comes the most important practical.

We will create a small Python utility that collects network information using `iproute2` and `ss`.

Eventually, this type of functionality can become part of:

```text
sentinel_agent/
    monitoring/
        gateway/
            interface_monitor.py
            connection_monitor.py
```

# 17. Practical 4 – Build SentinelAI Network Discovery

Create:

```bash
nano sentinel_network.py
```

Add:

```python
import subprocess
import json


def run_command(command):
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            check=True
        )

        return result.stdout

    except subprocess.CalledProcessError as error:
        print(f"Command failed: {error}")
        return None


def get_interfaces():

    output = run_command([
        "ip", "-j", "-details", "link", "show"
    ])

    if not output:
        return []

    return json.loads(output)


def get_ip_addresses():

    output = run_command([
        "ip", "-j", "addr", "show"
    ])

    if not output:
        return []

    return json.loads(output)


def get_routes():

    output = run_command([
        "ip", "-j", "route", "show"
    ])

    if not output:
        return []

    return json.loads(output)


def get_connections():

    output = run_command([
        "ss", "-j", "-t", "-u", "-a"
    ])

    if not output:
        return []

    return json.loads(output)


def main():

    print("\n===== SENTINELAI NETWORK DISCOVERY =====")

    print("\n[NETWORK INTERFACES]")

    interfaces = get_interfaces()

    for interface in interfaces:
        print(
            interface["ifname"],
            interface["operstate"]
        )

    print("\n[IP ADDRESSES]")

    addresses = get_ip_addresses()

    for interface in addresses:

        print(f"\nInterface: {interface['ifname']}")

        for address in interface.get("addr_info", []):

            print(
                address["family"],
                address["local"]
            )

    print("\n[ROUTING TABLE]")

    routes = get_routes()

    for route in routes:
        print(route)

    print("\n[NETWORK CONNECTIONS]")

    connections = get_connections()

    for connection in connections:
        print(connection)

    print("\n===== DISCOVERY COMPLETED =====")


if __name__ == "__main__":
    main()
```

Run:

```bash
python3 sentinel_network.py
```

**Important:** This uses JSON output rather than parsing terminal-formatted text. That's much better for building reliable software.

If your installed `ss` version doesn't support JSON output, check:

```bash
ss --help
```

You can temporarily use normal `ss` output instead.

### Understand the Python functions

| Function | Responsibility |
|---|---|
| `run_command()` | Executes Linux commands |
| `get_interfaces()` | Retrieves interface information |
| `get_ip_addresses()` | Retrieves IP addresses |
| `get_routes()` | Retrieves routing information |
| `get_connections()` | Retrieves socket information |
| `main()` | Combines everything |

One important implementation detail: `subprocess.run()` executes a command and waits for it to finish. It is appropriate for periodic snapshots, not continuous packet capture.

Also, avoid running every monitoring command with root privileges. Use elevated permissions only where necessary.

---

# PART E: HOW SENTINELAI WILL USE THIS

Now let's connect what we've learned to the actual architecture.

| Information | Linux command | SentinelAI component |
|---|---|---|
| Network interfaces | `ip link` | Interface Monitor |
| IP addresses | `ip addr` | Network Discovery |
| Routing tables | `ip route` | Network Topology |
| Neighbour information | `ip neigh` | Network Discovery |
| Interface statistics | `ip -s link` | Traffic Statistics |
| Listening ports | `ss -tuln` | Service Exposure Monitor |
| Active connections | `ss -tn` | Connection Monitor |
| Connection states | `ss -tan` | Connection Analysis |
| Process information | `ss -tulnp` | Service Identification |

### Proposed SentinelAI implementation

```text
        SENTINEL AGENT
               |
        GATEWAY MONITOR
               |
       NETWORK DISCOVERY
               |
       +-------+--------+
       |       |        |
    Interface Routes  Neighbours
    Monitor   Monitor  Monitor
       |
       +----------------+
               |
       CONNECTION MONITOR
               |
          ss Integration
               |
       NETWORK INFORMATION
               |
         EVENT PROCESSOR
               |
          SQLITE BUFFER
               |
       INTELLIGENCE SERVER
```

### Important architectural limitation

`iproute2` and `ss` provide network configuration and socket-level information.

They do NOT provide complete packet-level monitoring.

For example, they cannot reliably tell you:

- The HTTP request body.
- The exact URL requested.
- Every packet received.
- Whether an HTTP payload contains malicious content.

For those capabilities, we'll need packet capture and application-layer inspection tools later.

---

# 18. Your Assignment

Before moving to `tcpdump`, complete these tasks.

| Task | Expected result |
|---|---|
| Identify your Wi-Fi/Ethernet interface | Interface name |
| Find your local IP | IPv4 address |
| Identify your default gateway | Router IP |
| Identify listening ports | Port list |
| Identify running network services | Process names |
| Monitor established connections | Live connection information |
| Run the Python discovery program | Structured network information |

**Don't skip the practicals.** These commands will become the foundation of your SentinelAI monitoring implementation.

## Documentation

These are useful references for deeper learning:

- [iproute2 – Linux Manual](https://manpages.debian.org/trixie/iproute2/ip.8.en.html?utm_source=chatgpt.com)
- [ip address documentation](https://manpages.ubuntu.com/manpages/noble/man8/ip-address.8.html?utm_source=chatgpt.com)
- [ss – Linux Manual](https://man7.org/linux/man-pages/man8/ss.8%40%40iproute2.html?utm_source=chatgpt.com)
- [ip route documentation](https://manpages.debian.org/trixie/iproute2/ip-route.8.en.html?utm_source=chatgpt.com)

**Next tutorial:** `tcpdump + libpcap` — capturing real network packets, understanding packet headers, filtering traffic, and performing live packet inspection.