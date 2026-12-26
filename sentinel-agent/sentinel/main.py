from sentinel import __version__


def run(command: str) -> int:

    if command == "version":
        print(f"Sentinel Agent v{__version__}")
        return 0

    elif command == "status":
        print("\nSentinel Agent Status")
        print("---------------------")
        print("Application : Available")
        print(f"Version     : {__version__}")
        print("Collectors  : Not configured")
        print("Backend     : Not configured")
        print("Overall     : Application ready\n")
        return 0

    elif command == "check-config":
        print("Configuration support is not configured yet.")
        return 0

    print(f"Unknown command: {command}")
    return 2