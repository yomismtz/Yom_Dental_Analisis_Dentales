import os

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")

import math

import pytest
from PySide6.QtWidgets import QApplication

from app.database import Database
from app.incisor_height import (
    IncisorHeightDialog,
    calibrate_pixels_per_mm,
    measure_height_mm,
)


@pytest.fixture(scope="module")
def qapp():
    app = QApplication.instance() or QApplication([])
    yield app


@pytest.mark.parametrize(
    ("pixel_distance", "known_mm", "expected"),
    [(100, 10, 10), (25, 2.5, 10), (math.sqrt(200), 10, math.sqrt(2))],
)
def test_calibration_returns_pixels_per_mm(pixel_distance, known_mm, expected):
    assert calibrate_pixels_per_mm(pixel_distance, known_mm) == pytest.approx(expected)


@pytest.mark.parametrize(
    ("pixel_distance", "known_mm"),
    [
        (0, 10), (-1, 10), (10, 0), (10, -1),
        (float("nan"), 10), (10, float("inf")),
    ],
)
def test_calibration_rejects_zero_negative_and_non_finite_values(pixel_distance, known_mm):
    with pytest.raises(ValueError):
        calibrate_pixels_per_mm(pixel_distance, known_mm)


def test_measurement_uses_euclidean_distance_and_calibration():
    assert measure_height_mm((0, 0), (30, 40), 10) == pytest.approx(5)


def test_measurement_returns_none_until_both_points_and_scale_exist():
    assert measure_height_mm(None, (10, 20), 2) is None
    assert measure_height_mm((0, 0), (10, 20), None) is None


@pytest.mark.parametrize("scale", [0, -1, float("nan"), float("inf")])
def test_measurement_rejects_invalid_scale(scale):
    with pytest.raises(ValueError):
        measure_height_mm((0, 0), (10, 20), scale)


@pytest.mark.parametrize(
    ("gingival", "incisal"),
    [
        ((float("nan"), 0), (10, 20)),
        ((0, 0), (float("inf"), 20)),
        ((0,), (10, 20)),
    ],
)
def test_measurement_rejects_invalid_coordinates(gingival, incisal):
    with pytest.raises(ValueError):
        measure_height_mm(gingival, incisal, 2)


def test_dialog_selects_the_correct_fdi_teeth(qapp):
    upper = IncisorHeightDialog(arch="Superior")
    lower = IncisorHeightDialog(arch="Inferior")
    assert upper.teeth == ("11", "21")
    assert lower.teeth == ("41", "31")
    upper.close()
    lower.close()


def test_un calibrated_measurements_are_not_reported_as_millimeters(qapp):
    dialog = IncisorHeightDialog(arch="Superior")
    dialog.points["11"] = {"gingival": (10, 10), "incisal": (10, 60)}
    status, values, _, _ = dialog.values()
    assert status == "Pendiente"
    assert values["Mediciones por diente"]["11"]["altura_clinica_mm"] is None
    dialog.close()


def test_measurements_and_calibration_persist_through_database(tmp_path, qapp):
    dialog = IncisorHeightDialog(arch="Superior")
    dialog.points["11"] = {"gingival": (10, 10), "incisal": (10, 60)}
    dialog.points["21"] = {"gingival": (40, 10), "incisal": (40, 70)}
    dialog.pixels_per_mm = calibrate_pixels_per_mm(100, 10)
    dialog.calibration_mm = 10
    dialog.calibration_points = {"Cal A": (0, 0), "Cal B": (100, 0)}

    db = Database(tmp_path / "incisor-test.sqlite3")
    patient = db.create_patient("Paciente de prueba")
    status, values, observations, conclusion = dialog.values()
    db.save_analysis(
        patient["id"], "incisor_height_upper", status, values,
        observations, conclusion,
    )

    saved = db.analysis_for_patient(patient["id"])["incisor_height_upper"]
    reopened = IncisorHeightDialog(
        arch="Superior",
        existing={"status": saved["status"], "values": saved["values"]},
    )
    restored_status, restored_values, _, _ = reopened.values()

    assert restored_status == "Pendiente"
    assert restored_values["Mediciones por diente"]["11"]["altura_clinica_mm"] == 5.0
    assert restored_values["Mediciones por diente"]["21"]["altura_clinica_mm"] == 6.0
    assert restored_values["Píxeles por mm"] == 10
    assert restored_values["Puntos por diente"]["11"]["gingival"] == [10.0, 10.0]
    assert restored_values["Puntos de calibración"]["Cal B"] == [100.0, 0.0]
    dialog.close()
    reopened.close()
