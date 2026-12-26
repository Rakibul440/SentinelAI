import pytest

from sentinel import __version__
from sentinel.cli import main


def test_package_version():
    """Verify package version."""
    assert __version__ == "0.1.0"


def test_cli_help(capsys):
    """Verify CLI help output."""

    with pytest.raises(SystemExit) as exc:
        main(["--help"])

    assert exc.value.code == 0

    output = capsys.readouterr().out

    assert "version" in output
    assert "check-config" in output
    assert "status" in output


def test_version_command(capsys):
    """Verify version command."""

    exit_code = main(["version"])

    output = capsys.readouterr().out

    assert exit_code == 0
    assert "Sentinel Agent v0.1.0" in output


def test_status_command(capsys):
    """Verify status command."""

    exit_code = main(["status"])

    output = capsys.readouterr().out

    assert exit_code == 0
    assert "Application : Available" in output
    assert "Collectors  : Not configured" in output
    assert "Backend     : Not configured" in output


def test_check_config_command(capsys):
    """Verify configuration command."""

    exit_code = main(["check-config"])

    output = capsys.readouterr().out

    assert exit_code == 0
    assert "not configured yet" in output


def test_unknown_command():

    with pytest.raises(SystemExit) as exc:
        main(["invalid-command"])

    assert exc.value.code == 2


def test_no_command(capsys):
    """Verify help is displayed when no command is supplied."""

    exit_code = main([])

    output = capsys.readouterr().out

    assert exit_code == 0
    assert "usage:" in output