"""Sentinel Agent command-line interface."""

import argparse

from sentinel.main import run


def create_parser():
    parser = argparse.ArgumentParser(
        prog="sentinel-agent",
        description="Sentinel Agent - Endpoint Security Agent",
    )

    subparsers = parser.add_subparsers(
        dest="command",
        title="Available Commands",
    )

    # Version command
    subparsers.add_parser(
        "version",
        help="Display Sentinel Agent version",
    )

    # Configuration command
    subparsers.add_parser(
        "check-config",
        help="Check configuration readiness",
    )

    # Status command
    subparsers.add_parser(
        "status",
        help="Display application status",
    )

    return parser


def main():
    parser = create_parser()

    args = parser.parse_args()

    if not args.command:
        parser.print_help()
        return 0

    return run(args.command)


if __name__ == "__main__":
    raise SystemExit(main())