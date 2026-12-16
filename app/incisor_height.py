"""Medición calibrada de la altura clínica de incisivos centrales en modelos."""
import math

from PySide6.QtCore import Qt, Signal
from PySide6.QtGui import QColor, QPen, QPixmap
from PySide6.QtWidgets import (
    QComboBox, QDialog, QDialogButtonBox, QFormLayout, QGraphicsScene,
    QGraphicsView, QHBoxLayout, QInputDialog, QLabel, QMessageBox,
    QPushButton, QSplitter, QTableWidget, QTableWidgetItem, QHeaderView,
    QVBoxLayout, QWidget,
)


def calibrate_pixels_per_mm(pixel_distance, known_mm):
    """Return image scale after validating both measured and known distances."""
    pixel_distance = float(pixel_distance)
    known_mm = float(known_mm)
    if not math.isfinite(pixel_distance) or pixel_distance <= 0:
        raise ValueError("La distancia en píxeles debe ser positiva y finita.")
    if not math.isfinite(known_mm) or known_mm <= 0:
        raise ValueError("La distancia conocida debe ser positiva y finita.")
    return pixel_distance / known_mm


def measure_height_mm(gingival, incisal, pixels_per_mm):
    """Measure the straight-line distance between two anatomical points."""
    if gingival is None or incisal is None or pixels_per_mm is None:
        return None
    scale = float(pixels_per_mm)
    if not math.isfinite(scale) or scale <= 0:
        raise ValueError("La escala debe ser positiva y finita.")
    if len(gingival) != 2 or len(incisal) != 2:
        raise ValueError("Cada punto debe contener coordenadas x e y.")
    coordinates = tuple(float(v) for v in (*gingival, *incisal))
    if not all(math.isfinite(v) for v in coordinates):
        raise ValueError("Las coordenadas deben ser finitas.")
    return math.dist(coordinates[:2], coordinates[2:]) / scale


class HeightCanvas(QGraphicsView):
    point_placed = Signal(float, float)

    def __init__(self, parent=None):
        super().__init__(parent)
        self.scene_obj = QGraphicsScene(self)
        self.setScene(self.scene_obj)
        self.setBackgroundBrush(QColor("#22262e"))
        self.pixmap_item = None
        self.active = False
        self.annotations = []
        self.setDragMode(QGraphicsView.DragMode.ScrollHandDrag)

    def show_image(self, path):
        pix = QPixmap(path)
        if pix.isNull():
            raise ValueError("El archivo no contiene una imagen compatible.")
        self.scene_obj.clear()
        self.annotations = []
        self.pixmap_item = self.scene_obj.addPixmap(pix)
        self.scene_obj.setSceneRect(self.pixmap_item.boundingRect())
        self.resetTransform()
        self.fitInView(self.scene_obj.sceneRect(), Qt.AspectRatioMode.KeepAspectRatio)

    def set_point_mode(self, active):
        self.active = active
        self.setDragMode(
            QGraphicsView.DragMode.NoDrag if active
            else QGraphicsView.DragMode.ScrollHandDrag
        )

    def mousePressEvent(self, event):
        if self.active and event.button() == Qt.MouseButton.LeftButton:
            point = self.mapToScene(event.position().toPoint())
            if self.scene_obj.sceneRect().contains(point):
                self.point_placed.emit(point.x(), point.y())
                event.accept()
                return
        super().mousePressEvent(event)

    def wheelEvent(self, event):
        if self.pixmap_item is not None:
            factor = 1.15 if event.angleDelta().y() > 0 else 1 / 1.15
            self.scale(factor, factor)
            event.accept()
        else:
            super().wheelEvent(event)

    def render(self, points, calibration_points):
        for item in self.annotations:
            self.scene_obj.removeItem(item)
        self.annotations = []
        if self.pixmap_item is None:
            return
        colors = {"gingival": QColor("#22B8B0"), "incisal": QColor("#6D45A6")}
        for tooth, pair in points.items():
            if "gingival" in pair and "incisal" in pair:
                a, b = pair["gingival"], pair["incisal"]
                line = self.scene_obj.addLine(
                    a[0], a[1], b[0], b[1], QPen(QColor("#22B8B0"), 3)
                )
                self.annotations.append(line)
            for kind, (x, y) in pair.items():
                dot = self.scene_obj.addEllipse(
                    x - 5, y - 5, 10, 10,
                    QPen(colors[kind], 2), QColor("#FFFFFF")
                )
                label = self.scene_obj.addText(f"{tooth} · {'gingival' if kind == 'gingival' else 'incisal'}")
                label.setDefaultTextColor(QColor("#FFFFFF"))
                label.setPos(x + 7, y - 18)
                self.annotations.extend([dot, label])
        for label, (x, y) in calibration_points.items():
            dot = self.scene_obj.addEllipse(
                x - 5, y - 5, 10, 10, QPen(QColor("#E6B84A"), 2), QColor("#FFFFFF")
            )
            text = self.scene_obj.addText(label)
            text.setDefaultTextColor(QColor("#E6B84A"))
            text.setPos(x + 7, y - 18)
            self.annotations.extend([dot, text])

    def fit_image(self):
        if self.pixmap_item is not None:
            self.resetTransform()
            self.fitInView(self.scene_obj.sceneRect(), Qt.AspectRatioMode.KeepAspectRatio)


class IncisorHeightDialog(QDialog):
    """Mide por separado cada incisivo central visible en la vista frontal del modelo."""

    def __init__(self, image_path=None, arch="Superior", existing=None, parent=None):
        super().__init__(parent)
        self.arch = arch
        self.existing = existing or {}
        saved = self.existing.get("values", {})
        self.teeth = ("11", "21") if arch == "Superior" else ("41", "31")
        self.tooth_labels = (
            {"11": "Incisivo central superior derecho", "21": "Incisivo central superior izquierdo"}
            if arch == "Superior" else
            {"41": "Incisivo central inferior derecho", "31": "Incisivo central inferior izquierdo"}
        )
        raw = saved.get("Puntos por diente", {})
        self.points = {
            tooth: {
                key: tuple(value) for key, value in raw.get(tooth, {}).items()
                if key in ("gingival", "incisal") and isinstance(value, (list, tuple)) and len(value) == 2
            } for tooth in self.teeth
        }
        self.pixels_per_mm = float(saved.get("Píxeles por mm") or 0) or None
        self.calibration_mm = float(saved.get("Distancia de calibración · mm") or 0) or None
        self.calibration_points = {
            key: tuple(value) for key, value in saved.get("Puntos de calibración", {}).items()
            if isinstance(value, (list, tuple)) and len(value) == 2
        }
        self._calibration_capture = []
        self._active = None

        self.setWindowTitle(f"AVIS · Altura clínica de incisivos centrales · {arch}")
        self.resize(1380, 850)
        self.setMinimumSize(1080, 680)

        self.canvas = HeightCanvas()
        self.canvas.setMinimumSize(620, 500)
        self.canvas.point_placed.connect(self.on_point)
        self.image_status = QLabel(
            "Marca el punto más apical del margen gingival y el borde incisal de cada diente. "
            "La derecha e izquierda corresponden al paciente."
        )
        self.image_status.setWordWrap(True)
        if image_path:
            try:
                self.canvas.show_image(image_path)
            except Exception as exc:
                self.image_status.setText(f"No se pudo abrir el modelo: {exc}")
        else:
            self.image_status.setText("No se encontró la vista frontal del modelo de esta arcada.")

        self.status = QComboBox()
        self.status.addItems(["Pendiente", "En proceso", "Completo"])
        self.status.setCurrentText(self.existing.get("status", "Pendiente"))
        self.tooth_select = QComboBox()
        for tooth in self.teeth:
            self.tooth_select.addItem(f"{tooth} · {self.tooth_labels[tooth]}", tooth)
        self.point_select = QComboBox()
        self.point_select.addItem("Margen gingival", "gingival")
        self.point_select.addItem("Borde incisal", "incisal")

        self.place_button = QPushButton("Colocar / corregir punto")
        self.place_button.clicked.connect(self.activate_point)
        self.calibrate_button = QPushButton("Calibrar escala")
        self.calibrate_button.clicked.connect(self.begin_calibration)
        self.delete_button = QPushButton("Eliminar punto seleccionado")
        self.delete_button.clicked.connect(self.delete_point)
        self.fit_button = QPushButton("Ajustar imagen")
        self.fit_button.clicked.connect(self.canvas.fit_image)

        self.calibration_label = QLabel()
        self.calibration_label.setWordWrap(True)
        self.progress = QLabel()
        self.table = QTableWidget(len(self.teeth), 3)
        self.table.setHorizontalHeaderLabels(["Diente", "Lado", "Altura clínica (mm)"])
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeMode.Stretch)
        self.table.setEditTriggers(QTableWidget.EditTrigger.NoEditTriggers)

        left = QWidget()
        left_layout = QVBoxLayout(left)
        left_layout.addWidget(QLabel(f"Modelo frontal · arcada {arch}"))
        left_layout.addWidget(self.canvas, 1)
        left_layout.addWidget(self.image_status)

        right = QWidget()
        right_layout = QVBoxLayout(right)
        form = QFormLayout()
        form.addRow("Estado", self.status)
        form.addRow("Diente", self.tooth_select)
        form.addRow("Punto anatómico", self.point_select)
        right_layout.addLayout(form)
        actions = QHBoxLayout()
        actions.addWidget(self.place_button)
        actions.addWidget(self.delete_button)
        right_layout.addLayout(actions)
        calibration_actions = QHBoxLayout()
        calibration_actions.addWidget(self.calibrate_button)
        calibration_actions.addWidget(self.fit_button)
        right_layout.addLayout(calibration_actions)
        right_layout.addWidget(self.calibration_label)
        right_layout.addWidget(self.progress)
        right_layout.addWidget(self.table)
        right_layout.addWidget(QLabel(
            "La altura se calcula como la distancia recta entre el margen gingival y el borde incisal. "
            "No se genera una interpretación automática ni una norma de referencia."
        ))

        splitter = QSplitter(Qt.Orientation.Horizontal)
        splitter.addWidget(left)
        splitter.addWidget(right)
        splitter.setStretchFactor(0, 3)
        splitter.setStretchFactor(1, 2)
        buttons = QDialogButtonBox(
            QDialogButtonBox.StandardButton.Save | QDialogButtonBox.StandardButton.Cancel
        )
        buttons.accepted.connect(self.accept)
        buttons.rejected.connect(self.reject)
        layout = QVBoxLayout(self)
        layout.addWidget(QLabel(
            "Para cada incisivo central marca dos puntos: margen gingival y borde incisal. "
            "Calibra con dos puntos de una referencia de longitud conocida en la misma imagen."
        ))
        layout.addWidget(splitter, 1)
        layout.addWidget(buttons)
        self.update_view()

    def activate_point(self):
        tooth = self.tooth_select.currentData()
        kind = self.point_select.currentData()
        self._active = (tooth, kind)
        self.canvas.set_point_mode(True)
        label = "margen gingival" if kind == "gingival" else "borde incisal"
        self.image_status.setText(f"Marca el {label} del diente {tooth} ({self.tooth_labels[tooth]}).")

    def begin_calibration(self):
        if self.canvas.pixmap_item is None:
            QMessageBox.warning(self, "Sin modelo", "Carga la vista frontal del modelo antes de calibrar.")
            return
        self._calibration_capture = []
        self._active = ("__CAL", "A")
        self.canvas.set_point_mode(True)
        self.image_status.setText(
            "Calibración: marca el primer extremo de una referencia cuya longitud real conozcas."
        )

    def on_point(self, x, y):
        if self._active and self._active[0] == "__CAL":
            label = self._active[1]
            self.calibration_points[f"Cal {label}"] = (x, y)
            self._calibration_capture.append((x, y))
            if label == "A":
                self._active = ("__CAL", "B")
                self.image_status.setText("Marca el segundo extremo de la referencia de calibración.")
                self.update_view()
                return
            pixel_distance = math.dist(self._calibration_capture[0], self._calibration_capture[1])
            if pixel_distance <= 0:
                QMessageBox.warning(self, "Calibración inválida", "Selecciona dos puntos distintos.")
                self.calibration_points = {}
                self._active = None
                self.canvas.set_point_mode(False)
                self.update_view()
                return
            millimeters, ok = QInputDialog.getDouble(
                self, "Distancia conocida", "¿Cuántos milímetros mide la referencia seleccionada?",
                10.0, 0.01, 1000.0, 2
            )
            if ok and millimeters > 0:
                self.pixels_per_mm = calibrate_pixels_per_mm(pixel_distance, millimeters)
                self.calibration_mm = millimeters
                self.image_status.setText("Escala calibrada para esta imagen.")
            else:
                self.calibration_points = {}
                self.image_status.setText("Calibración cancelada.")
            self._active = None
            self.canvas.set_point_mode(False)
            self.update_view()
            return

        if self._active:
            tooth, kind = self._active
            self.points[tooth][kind] = (float(x), float(y))
            self._active = None
            self.canvas.set_point_mode(False)
            self.image_status.setText(f"Punto guardado para el diente {tooth}.")
            self.update_view()

    def delete_point(self):
        tooth = self.tooth_select.currentData()
        kind = self.point_select.currentData()
        self.points[tooth].pop(kind, None)
        self.update_view()

    def update_view(self):
        self.canvas.render(self.points, self.calibration_points)
        complete = 0
        self.table.setRowCount(len(self.teeth))
        for row, tooth in enumerate(self.teeth):
            pair = self.points[tooth]
            height = None
            if "gingival" in pair and "incisal" in pair and self.pixels_per_mm:
                height = measure_height_mm(pair["gingival"], pair["incisal"], self.pixels_per_mm)
                complete += 1
            side = "Derecho" if tooth in ("11", "41") else "Izquierdo"
            values = [tooth, side, f"{height:.2f}" if height is not None else "—"]
            for col, value in enumerate(values):
                self.table.setItem(row, col, QTableWidgetItem(str(value)))
        self.progress.setText(
            f"Dientes medibles: {complete}/{len(self.teeth)} · "
            f"Puntos colocados: {sum(len(p) for p in self.points.values())}/{len(self.teeth) * 2}"
        )
        if self.pixels_per_mm:
            self.calibration_label.setText(
                f"Escala calibrada: {self.calibration_mm:g} mm · {self.pixels_per_mm:.4f} px/mm"
            )
        else:
            self.calibration_label.setText("Escala sin calibrar · las medidas en mm están pendientes.")
        self.table.resizeRowsToContents()

    def values(self):
        measurements = {}
        for tooth in self.teeth:
            pair = self.points[tooth]
            height = (
                measure_height_mm(pair.get("gingival"), pair.get("incisal"), self.pixels_per_mm)
            )
            measurements[tooth] = {
                "diente": self.tooth_labels[tooth],
                "lado": "Derecho" if tooth in ("11", "41") else "Izquierdo",
                "altura_clinica_mm": round(height, 2) if height is not None else None,
            }
        values = {
            "Arcada": self.arch,
            "Mediciones por diente": measurements,
            "Puntos por diente": {
                tooth: {key: [float(v[0]), float(v[1])] for key, v in pair.items()}
                for tooth, pair in self.points.items()
            },
            "Píxeles por mm": float(self.pixels_per_mm) if self.pixels_per_mm else "",
            "Distancia de calibración · mm": float(self.calibration_mm) if self.calibration_mm else "",
            "Puntos de calibración": {
                key: [float(v[0]), float(v[1])] for key, v in self.calibration_points.items()
            },
        }
        return (
            self.status.currentText(), values, "", ""
        )
