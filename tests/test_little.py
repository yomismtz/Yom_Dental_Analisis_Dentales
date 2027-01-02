from app.little import little_measurements

def test_little_sums_four_contact_displacements():
    points = {
        "P1": (0, 0),
        "P2": (3, 4),
        "P3": (6, 8),
        "P4": (9, 12),
        "P5": (12, 16),
        "P6": (15, 20),
    }
    segments, total = little_measurements(points)
    assert len(segments) == 5
    assert all(value == 5 for value in segments.values())
    assert total == 25

def test_little_does_not_report_total_with_missing_contact():
    points = {"P1": (0, 0), "P2": (3, 4), "P3": (6, 8)}
    segments, total = little_measurements(points)
    assert len(segments) == 2
    assert total is None

def test_little_returns_zero_for_coincident_contacts():
    points = {key: (10, 10) for key in ("P1", "P2", "P3", "P4", "P5", "P6")}
    segments, total = little_measurements(points)
    assert total == 0


def test_little_returns_zero_for_one_shared_interproximal_contact():
    points = {
        "P1": (0, 0),
        "P2": (10, 5),
        "P3": (10, 5),  # P2 y P3 comparten exactamente el mismo punto
        "P4": (20, 5),
        "P5": (30, 5),
        "P6": (40, 5),
    }
    segments, total = little_measurements(points)
    assert list(segments.values())[1] == 0
    assert total == 10 + 0 + 10 + 10 + 10
