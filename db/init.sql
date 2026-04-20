CREATE DATABASE IF NOT EXISTS nomina_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE nomina_db;

SET NAMES utf8mb4;

-- ==========================================
-- 1. TABLAS
-- ==========================================

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('Administrador', 'RRHH') DEFAULT 'Administrador'
);

CREATE TABLE colaboradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    dpi VARCHAR(15) UNIQUE NOT NULL,
    salario_base DECIMAL(10,2) NOT NULL,
    fecha_ingreso DATE NOT NULL,
    cargo VARCHAR(100) NOT NULL,
    departamento VARCHAR(100) NOT NULL,
    estado ENUM('Activo', 'Inactivo') DEFAULT 'Activo'
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE bitacora_bajas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_colaborador INT NOT NULL,
    fecha_baja DATETIME NOT NULL,
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id)
);

CREATE TABLE productividad (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_colaborador INT NOT NULL,
    mes_anio VARCHAR(7) NOT NULL, -- MM-YYYY
    horas_extras INT DEFAULT 0,
    dias_ausencia INT DEFAULT 0,
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id)
);

CREATE TABLE prestaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_colaborador INT NOT NULL,
    tipo_prestacion ENUM('Bono 14', 'Aguinaldo', 'Vacaciones', 'Indemnizacion') NOT NULL,
    monto_calculado DECIMAL(10,2) NOT NULL,
    fecha_pago DATE NOT NULL,
    fecha_corte DATE NOT NULL,
    observacion VARCHAR(255) DEFAULT NULL,
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id)
);

CREATE TABLE planillas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha_pago DATE NOT NULL,
    tipo_nomina ENUM('Semanal', 'Quincenal', 'Mensual') NOT NULL,
    aplica_isr TINYINT(1) DEFAULT 0,
    aplica_irtra TINYINT(1) DEFAULT 0,
    aplica_intecap TINYINT(1) DEFAULT 0
);

CREATE TABLE detalle_planilla (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_planilla INT NOT NULL,
    id_colaborador INT NOT NULL,
    salario_devengado DECIMAL(10,2) NOT NULL,
    horas_extras_monto DECIMAL(10,2) DEFAULT 0.00,
    bonificacion_incentivo DECIMAL(10,2) DEFAULT 0.00,
    descuento_igss DECIMAL(10,2) DEFAULT 0.00,
    descuento_isr DECIMAL(10,2) DEFAULT 0.00,
    aporte_irtra DECIMAL(10,2) DEFAULT 0.00,
    aporte_intecap DECIMAL(10,2) DEFAULT 0.00,
    descuento_permiso_sin_goce DECIMAL(10,2) DEFAULT 0.00,
    otras_deducciones DECIMAL(10,2) DEFAULT 0.00,
    salario_neto DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_planilla) REFERENCES planillas(id),
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id)
);

-- ==========================================
-- VACACIONES Y PERMISOS
-- ==========================================

CREATE TABLE vacaciones_saldos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_colaborador INT NOT NULL UNIQUE,
    dias_ganados DECIMAL(10,2) DEFAULT 0,
    dias_usados DECIMAL(10,2) DEFAULT 0,
    dias_disponibles DECIMAL(10,2) DEFAULT 0,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id)
);

CREATE TABLE vacaciones_movimientos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_colaborador INT NOT NULL,
    tipo_movimiento ENUM('GENERACION', 'USO', 'AJUSTE') NOT NULL,
    dias DECIMAL(10,2) NOT NULL,
    fecha_movimiento DATE NOT NULL,
    observacion VARCHAR(255),
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id)
);

CREATE TABLE permisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_colaborador INT NOT NULL,
    tipo_permiso ENUM('Con goce', 'Sin goce') NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    dias DECIMAL(10,2) NOT NULL,
    motivo VARCHAR(255),
    afecta_salario TINYINT(1) DEFAULT 0,
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id)
);

-- ==========================================
-- 2. DATOS DE PRUEBA
-- ==========================================

INSERT INTO colaboradores (
    nombre,
    dpi,
    salario_base,
    fecha_ingreso,
    cargo,
    departamento,
    estado
)
VALUES
('Juan Pérez', '2541896540101', 8000.00, '2025-01-15', 'Analista', 'Recursos Humanos', 'Activo'),
('María López', '1234567890101', 6500.00, '2025-03-01', 'Asistente', 'Administración', 'Activo');

-- admin / password: admin123
INSERT INTO usuarios (username, password_hash, rol)
VALUES ('admin', '$2b$10$7QSFHexf6Gy0ZPiPSYjlhO6lRMBLH0gr5OqtnwlQMEm0/rbqs6OFC', 'Administrador');

-- ==========================================
-- 3. FUNCIONES, PROCEDIMIENTOS Y TRIGGERS
-- ==========================================

DELIMITER //

-- ==========================================
-- FUNCIONES DE CÁLCULO
-- ==========================================

CREATE FUNCTION fn_calcular_igss(salario DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN ROUND(salario * 0.0483, 2);
END //

CREATE FUNCTION fn_calcular_irtra(salario DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN ROUND(salario * 0.01, 2);
END //

CREATE FUNCTION fn_calcular_intecap(salario DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN ROUND(salario * 0.01, 2);
END //

CREATE FUNCTION fn_calcular_isr(salario DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    /*
      Simplificado para prototipo.
      Puedes ajustarlo luego según reglas más formales.
    */
    IF salario <= 5000 THEN
        RETURN 0.00;
    ELSE
        RETURN ROUND(salario * 0.05, 2);
    END IF;
END //

CREATE FUNCTION fn_salario_diario_promedio(salario DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN ROUND(salario / 30, 2);
END //

CREATE FUNCTION fn_calcular_bono14_proporcional(
    salario DECIMAL(10,2),
    fecha_ingreso DATE,
    fecha_corte DATE
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE inicio_periodo DATE;
    DECLARE fecha_inicio_calculo DATE;
    DECLARE dias_laborados INT;

    SET inicio_periodo = STR_TO_DATE(CONCAT(YEAR(fecha_corte) - IF(MONTH(fecha_corte) < 7, 1, 0), '-07-01'), '%Y-%m-%d');
    SET fecha_inicio_calculo = GREATEST(fecha_ingreso, inicio_periodo);
    SET dias_laborados = DATEDIFF(fecha_corte, fecha_inicio_calculo) + 1;

    IF dias_laborados < 0 THEN
        SET dias_laborados = 0;
    END IF;

    RETURN ROUND((salario / 365) * dias_laborados, 2);
END //

CREATE FUNCTION fn_calcular_aguinaldo_proporcional(
    salario DECIMAL(10,2),
    fecha_ingreso DATE,
    fecha_corte DATE
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE inicio_periodo DATE;
    DECLARE fecha_inicio_calculo DATE;
    DECLARE dias_laborados INT;

    SET inicio_periodo = STR_TO_DATE(CONCAT(YEAR(fecha_corte) - IF(MONTH(fecha_corte) < 12, 1, 0), '-12-01'), '%Y-%m-%d');
    SET fecha_inicio_calculo = GREATEST(fecha_ingreso, inicio_periodo);
    SET dias_laborados = DATEDIFF(fecha_corte, fecha_inicio_calculo) + 1;

    IF dias_laborados < 0 THEN
        SET dias_laborados = 0;
    END IF;

    RETURN ROUND((salario / 365) * dias_laborados, 2);
END //

CREATE FUNCTION fn_calcular_vacaciones_proporcionales(
    salario DECIMAL(10,2),
    fecha_ingreso DATE,
    fecha_corte DATE
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE dias_laborados INT;
    DECLARE salario_diario DECIMAL(10,2);
    DECLARE dias_vacaciones DECIMAL(10,2);

    SET dias_laborados = DATEDIFF(fecha_corte, fecha_ingreso) + 1;

    IF dias_laborados < 0 THEN
        SET dias_laborados = 0;
    END IF;

    SET salario_diario = salario / 30;
    SET dias_vacaciones = (15 * dias_laborados) / 365;

    RETURN ROUND(salario_diario * dias_vacaciones, 2);
END //

CREATE FUNCTION fn_calcular_indemnizacion(
    salario DECIMAL(10,2),
    fecha_ingreso DATE,
    fecha_corte DATE
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE dias_laborados INT;
    DECLARE anios_proporcionales DECIMAL(10,4);

    SET dias_laborados = DATEDIFF(fecha_corte, fecha_ingreso) + 1;

    IF dias_laborados < 0 THEN
        SET dias_laborados = 0;
    END IF;

    SET anios_proporcionales = dias_laborados / 365;

    RETURN ROUND(salario * anios_proporcionales, 2);
END //

CREATE FUNCTION fn_calcular_dias_vacaciones_ganados(
    fecha_ingreso DATE,
    fecha_corte DATE
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE dias_laborados INT;
    DECLARE dias_ganados DECIMAL(10,2);

    SET dias_laborados = DATEDIFF(fecha_corte, fecha_ingreso) + 1;

    IF dias_laborados < 0 THEN
        SET dias_laborados = 0;
    END IF;

    SET dias_ganados = (15 * dias_laborados) / 365;

    RETURN ROUND(dias_ganados, 2);
END //
-- ==========================================
-- RRHH
-- ==========================================

CREATE PROCEDURE sp_alta_colaborador(
    IN p_nombre VARCHAR(100),
    IN p_dpi VARCHAR(15),
    IN p_salario DECIMAL(10,2),
    IN p_fecha DATE,
    IN p_cargo VARCHAR(100),
    IN p_departamento VARCHAR(100)
)
BEGIN
    INSERT INTO colaboradores (
        nombre,
        dpi,
        salario_base,
        fecha_ingreso,
        cargo,
        departamento
    )
    VALUES (
        p_nombre,
        p_dpi,
        p_salario,
        p_fecha,
        p_cargo,
        p_departamento
    );
END //

CREATE PROCEDURE sp_actualizar_colaborador(
    IN p_id INT,
    IN p_nombre VARCHAR(100),
    IN p_dpi VARCHAR(15),
    IN p_salario DECIMAL(10,2),
    IN p_fecha DATE,
    IN p_cargo VARCHAR(100),
    IN p_departamento VARCHAR(100)
)
BEGIN
    UPDATE colaboradores
    SET nombre = p_nombre,
        dpi = p_dpi,
        salario_base = p_salario,
        fecha_ingreso = p_fecha,
        cargo = p_cargo,
        departamento = p_departamento
    WHERE id = p_id;
END //


CREATE PROCEDURE sp_baja_colaborador(IN p_id INT)
BEGIN
    UPDATE colaboradores
    SET estado = 'Inactivo'
    WHERE id = p_id;
END //

CREATE PROCEDURE sp_reactivar_colaborador(IN p_id INT)
BEGIN
    UPDATE colaboradores
    SET estado = 'Activo'
    WHERE id = p_id;
END //

CREATE PROCEDURE sp_obtener_colaboradores()
BEGIN
    SELECT *
    FROM colaboradores
    ORDER BY nombre ASC;
END //

CREATE PROCEDURE sp_obtener_colaboradores_activos()
BEGIN
    SELECT *
    FROM colaboradores
    WHERE estado = 'Activo'
    ORDER BY nombre ASC;
END //

-- ==========================================
-- NÓMINA
-- ==========================================

CREATE FUNCTION fn_calcular_descuento_permiso_sin_goce(
    salario DECIMAL(10,2),
    dias INT,
    divisor INT
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE salario_periodo DECIMAL(10,2);
    DECLARE salario_diario DECIMAL(10,2);

    SET salario_periodo = salario / divisor;
    SET salario_diario = salario_periodo / 30;

    RETURN ROUND(salario_diario * dias, 2);
END //

DROP PROCEDURE IF EXISTS sp_generar_nomina //

CREATE PROCEDURE sp_generar_nomina(
    IN p_fecha DATE,
    IN p_tipo ENUM('Semanal', 'Quincenal', 'Mensual'),
    IN p_aplica_isr TINYINT(1),
    IN p_aplica_irtra TINYINT(1),
    IN p_aplica_intecap TINYINT(1),
    IN p_mes_anio VARCHAR(7)
)
BEGIN
    DECLARE divisor INT;
    DECLARE bono_proporcional DECIMAL(10,2);

    IF p_tipo = 'Mensual' THEN
        SET divisor = 1;
        SET bono_proporcional = 250.00;
    ELSEIF p_tipo = 'Quincenal' THEN
        SET divisor = 2;
        SET bono_proporcional = 125.00;
    ELSE
        SET divisor = 4;
        SET bono_proporcional = 62.50;
    END IF;

    INSERT INTO planillas (
        fecha_pago,
        tipo_nomina,
        aplica_isr,
        aplica_irtra,
        aplica_intecap
    )
    VALUES (
        p_fecha,
        p_tipo,
        p_aplica_isr,
        p_aplica_irtra,
        p_aplica_intecap
    );

    SET @last_id = LAST_INSERT_ID();

    INSERT INTO detalle_planilla (
        id_planilla,
        id_colaborador,
        salario_devengado,
        horas_extras_monto,
        bonificacion_incentivo,
        descuento_igss,
        descuento_isr,
        aporte_irtra,
        aporte_intecap,
        descuento_permiso_sin_goce,
        otras_deducciones,
        salario_neto
    )
    SELECT
        @last_id,
        c.id,

        ROUND(c.salario_base / divisor, 2) AS salario_devengado,

        fn_calcular_horas_extra(
            c.salario_base,
            COALESCE(prod.horas_extras, 0),
            divisor
        ) AS horas_extras_monto,

        bono_proporcional,

        fn_calcular_igss(
            (
                (c.salario_base / divisor)
                + fn_calcular_horas_extra(c.salario_base, COALESCE(prod.horas_extras, 0), divisor)
                - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(prod.dias_ausencia, 0), divisor)
                - fn_calcular_descuento_permiso_sin_goce(c.salario_base, COALESCE(perm.dias_sin_goce, 0), divisor)
            )
        ) AS descuento_igss,

        CASE
            WHEN p_aplica_isr = 1 THEN fn_calcular_isr(
                (
                    (c.salario_base / divisor)
                    + fn_calcular_horas_extra(c.salario_base, COALESCE(prod.horas_extras, 0), divisor)
                    - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(prod.dias_ausencia, 0), divisor)
                    - fn_calcular_descuento_permiso_sin_goce(c.salario_base, COALESCE(perm.dias_sin_goce, 0), divisor)
                )
            )
            ELSE 0.00
        END AS descuento_isr,

        CASE
            WHEN p_aplica_irtra = 1 THEN fn_calcular_irtra(c.salario_base / divisor)
            ELSE 0.00
        END AS aporte_irtra,

        CASE
            WHEN p_aplica_intecap = 1 THEN fn_calcular_intecap(c.salario_base / divisor)
            ELSE 0.00
        END AS aporte_intecap,

        fn_calcular_descuento_permiso_sin_goce(
            c.salario_base,
            COALESCE(perm.dias_sin_goce, 0),
            divisor
        ) AS descuento_permiso_sin_goce,

        fn_calcular_descuento_ausencia(
            c.salario_base,
            COALESCE(prod.dias_ausencia, 0),
            divisor
        ) AS otras_deducciones,

        ROUND(
            (
                (c.salario_base / divisor)
                + fn_calcular_horas_extra(c.salario_base, COALESCE(prod.horas_extras, 0), divisor)
                + bono_proporcional
                - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(prod.dias_ausencia, 0), divisor)
                - fn_calcular_descuento_permiso_sin_goce(c.salario_base, COALESCE(perm.dias_sin_goce, 0), divisor)
            )
            - fn_calcular_igss(
                (
                    (c.salario_base / divisor)
                    + fn_calcular_horas_extra(c.salario_base, COALESCE(prod.horas_extras, 0), divisor)
                    - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(prod.dias_ausencia, 0), divisor)
                    - fn_calcular_descuento_permiso_sin_goce(c.salario_base, COALESCE(perm.dias_sin_goce, 0), divisor)
                )
            )
            - CASE
                WHEN p_aplica_isr = 1 THEN fn_calcular_isr(
                    (
                        (c.salario_base / divisor)
                        + fn_calcular_horas_extra(c.salario_base, COALESCE(prod.horas_extras, 0), divisor)
                        - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(prod.dias_ausencia, 0), divisor)
                        - fn_calcular_descuento_permiso_sin_goce(c.salario_base, COALESCE(perm.dias_sin_goce, 0), divisor)
                    )
                )
                ELSE 0.00
              END,
            2
        ) AS salario_neto

    FROM colaboradores c

    LEFT JOIN (
        SELECT
            id_colaborador,
            SUM(horas_extras) AS horas_extras,
            SUM(dias_ausencia) AS dias_ausencia
        FROM productividad
        WHERE mes_anio = p_mes_anio
        GROUP BY id_colaborador
    ) prod
        ON prod.id_colaborador = c.id

    LEFT JOIN (
        SELECT
            id_colaborador,
            SUM(dias) AS dias_sin_goce
        FROM permisos
        WHERE tipo_permiso = 'Sin goce'
          AND (
                DATE_FORMAT(fecha_inicio, '%m-%Y') = p_mes_anio
             OR DATE_FORMAT(fecha_fin, '%m-%Y') = p_mes_anio
          )
        GROUP BY id_colaborador
    ) perm
        ON perm.id_colaborador = c.id

    WHERE c.estado = 'Activo';
END //

DROP PROCEDURE IF EXISTS sp_obtener_planillas //

CREATE PROCEDURE sp_obtener_planillas()
BEGIN
    SELECT
        p.id AS id_planilla,
        p.fecha_pago,
        p.tipo_nomina,
        p.aplica_isr,
        p.aplica_irtra,
        p.aplica_intecap,
        c.id AS id_colaborador,
        c.nombre,
        dp.salario_devengado,
        dp.horas_extras_monto,
        dp.bonificacion_incentivo,
        dp.descuento_igss,
        dp.descuento_isr,
        dp.aporte_irtra,
        dp.aporte_intecap,
        dp.descuento_permiso_sin_goce,
        dp.otras_deducciones,
        dp.salario_neto
    FROM planillas p
    INNER JOIN detalle_planilla dp ON p.id = dp.id_planilla
    INNER JOIN colaboradores c ON dp.id_colaborador = c.id
    ORDER BY p.fecha_pago DESC, c.nombre ASC;
END //

DROP PROCEDURE IF EXISTS sp_obtener_planillas_por_tipo //

CREATE PROCEDURE sp_obtener_planillas_por_tipo(
    IN p_tipo ENUM('Semanal', 'Quincenal', 'Mensual')
)
BEGIN
    SELECT
        p.id AS id_planilla,
        p.fecha_pago,
        p.tipo_nomina,
        p.aplica_isr,
        p.aplica_irtra,
        p.aplica_intecap,
        c.id AS id_colaborador,
        c.nombre,
        dp.salario_devengado,
        dp.horas_extras_monto,
        dp.bonificacion_incentivo,
        dp.descuento_igss,
        dp.descuento_isr,
        dp.aporte_irtra,
        dp.aporte_intecap,
        dp.descuento_permiso_sin_goce,
        dp.otras_deducciones,
        dp.salario_neto
    FROM planillas p
    INNER JOIN detalle_planilla dp ON p.id = dp.id_planilla
    INNER JOIN colaboradores c ON dp.id_colaborador = c.id
    WHERE p.tipo_nomina = p_tipo
    ORDER BY p.fecha_pago DESC, c.nombre ASC;
END //

DROP PROCEDURE IF EXISTS sp_obtener_planillas_por_colaborador //

CREATE PROCEDURE sp_obtener_planillas_por_colaborador(
    IN p_id_colaborador INT
)
BEGIN
    SELECT
        p.id AS id_planilla,
        p.fecha_pago,
        p.tipo_nomina,
        p.aplica_isr,
        p.aplica_irtra,
        p.aplica_intecap,
        c.id AS id_colaborador,
        c.nombre,
        dp.salario_devengado,
        dp.horas_extras_monto,
        dp.bonificacion_incentivo,
        dp.descuento_igss,
        dp.descuento_isr,
        dp.aporte_irtra,
        dp.aporte_intecap,
        dp.descuento_permiso_sin_goce,
        dp.otras_deducciones,
        dp.salario_neto
    FROM planillas p
    INNER JOIN detalle_planilla dp ON p.id = dp.id_planilla
    INNER JOIN colaboradores c ON dp.id_colaborador = c.id
    WHERE c.id = p_id_colaborador
    ORDER BY p.fecha_pago DESC;
END //

DROP PROCEDURE IF EXISTS sp_obtener_planillas_por_colaborador_y_tipo //

CREATE PROCEDURE sp_obtener_planillas_por_colaborador_y_tipo(
    IN p_id_colaborador INT,
    IN p_tipo ENUM('Semanal', 'Quincenal', 'Mensual')
)
BEGIN
    SELECT
        p.id AS id_planilla,
        p.fecha_pago,
        p.tipo_nomina,
        p.aplica_isr,
        p.aplica_irtra,
        p.aplica_intecap,
        c.id AS id_colaborador,
        c.nombre,
        dp.salario_devengado,
        dp.horas_extras_monto,
        dp.bonificacion_incentivo,
        dp.descuento_igss,
        dp.descuento_isr,
        dp.aporte_irtra,
        dp.aporte_intecap,
        dp.descuento_permiso_sin_goce,
        dp.otras_deducciones,
        dp.salario_neto
    FROM planillas p
    INNER JOIN detalle_planilla dp ON p.id = dp.id_planilla
    INNER JOIN colaboradores c ON dp.id_colaborador = c.id
    WHERE c.id = p_id_colaborador
      AND p.tipo_nomina = p_tipo
    ORDER BY p.fecha_pago DESC;
END //

-- ==========================================
-- PRODUCTIVIDAD
-- ==========================================

CREATE PROCEDURE sp_registrar_productividad(
    IN p_id_colaborador INT,
    IN p_mes_anio VARCHAR(7),
    IN p_horas_extras INT,
    IN p_dias_ausencia INT
)
BEGIN
    INSERT INTO productividad (id_colaborador, mes_anio, horas_extras, dias_ausencia)
    VALUES (p_id_colaborador, p_mes_anio, p_horas_extras, p_dias_ausencia);
END //

CREATE PROCEDURE sp_obtener_productividad()
BEGIN
    SELECT
        p.id,
        c.id AS id_colaborador,
        c.nombre,
        p.mes_anio,
        p.horas_extras,
        p.dias_ausencia
    FROM productividad p
    INNER JOIN colaboradores c ON p.id_colaborador = c.id
    ORDER BY p.mes_anio DESC, c.nombre ASC;
END //

-- ==========================================
-- PRESTACIONES
-- ==========================================

CREATE PROCEDURE sp_registrar_prestacion(
    IN p_id_colaborador INT,
    IN p_tipo_prestacion ENUM('Bono 14', 'Aguinaldo', 'Vacaciones', 'Indemnizacion'),
    IN p_monto DECIMAL(10,2),
    IN p_fecha_pago DATE,
    IN p_fecha_corte DATE,
    IN p_observacion VARCHAR(255)
)
BEGIN
    INSERT INTO prestaciones (
        id_colaborador,
        tipo_prestacion,
        monto_calculado,
        fecha_pago,
        fecha_corte,
        observacion
    )
    VALUES (
        p_id_colaborador,
        p_tipo_prestacion,
        p_monto,
        p_fecha_pago,
        p_fecha_corte,
        p_observacion
    );
END //

CREATE PROCEDURE sp_registrar_prestacion_automatica(
    IN p_id_colaborador INT,
    IN p_tipo_prestacion ENUM('Bono 14', 'Aguinaldo', 'Vacaciones', 'Indemnizacion'),
    IN p_fecha_pago DATE,
    IN p_fecha_corte DATE,
    IN p_aplica_indemnizacion TINYINT(1)
)
BEGIN
    DECLARE v_salario DECIMAL(10,2);
    DECLARE v_fecha_ingreso DATE;
    DECLARE v_monto DECIMAL(10,2);

    SELECT salario_base, fecha_ingreso
    INTO v_salario, v_fecha_ingreso
    FROM colaboradores
    WHERE id = p_id_colaborador
    LIMIT 1;

    IF p_tipo_prestacion = 'Bono 14' THEN
        SET v_monto = fn_calcular_bono14_proporcional(v_salario, v_fecha_ingreso, p_fecha_corte);

    ELSEIF p_tipo_prestacion = 'Aguinaldo' THEN
        SET v_monto = fn_calcular_aguinaldo_proporcional(v_salario, v_fecha_ingreso, p_fecha_corte);

    ELSEIF p_tipo_prestacion = 'Vacaciones' THEN
        SET v_monto = fn_calcular_vacaciones_proporcionales(v_salario, v_fecha_ingreso, p_fecha_corte);

    ELSEIF p_tipo_prestacion = 'Indemnizacion' THEN
        IF p_aplica_indemnizacion = 1 THEN
            SET v_monto = fn_calcular_indemnizacion(v_salario, v_fecha_ingreso, p_fecha_corte);
        ELSE
            SET v_monto = 0.00;
        END IF;
    END IF;

    INSERT INTO prestaciones (
        id_colaborador,
        tipo_prestacion,
        monto_calculado,
        fecha_pago,
        fecha_corte,
        observacion
    )
    VALUES (
        p_id_colaborador,
        p_tipo_prestacion,
        v_monto,
        p_fecha_pago,
        p_fecha_corte,
        CASE
            WHEN p_tipo_prestacion = 'Indemnizacion' AND p_aplica_indemnizacion = 0
                THEN 'No aplica indemnización'
            ELSE 'Cálculo automático'
        END
    );
END //

CREATE PROCEDURE sp_obtener_prestaciones()
BEGIN
    SELECT
        p.id,
        c.id AS id_colaborador,
        c.nombre,
        p.tipo_prestacion,
        p.monto_calculado,
        p.fecha_pago,
        p.fecha_corte,
        p.observacion
    FROM prestaciones p
    INNER JOIN colaboradores c ON p.id_colaborador = c.id
    ORDER BY p.fecha_pago DESC, c.nombre ASC;
END //

-- ==========================================
-- USUARIOS / LOGIN / ADMIN
-- ==========================================

CREATE PROCEDURE sp_crear_usuario(
    IN p_username VARCHAR(50),
    IN p_password_hash VARCHAR(255),
    IN p_rol ENUM('Administrador', 'RRHH')
)
BEGIN
    INSERT INTO usuarios (username, password_hash, rol)
    VALUES (p_username, p_password_hash, p_rol);
END //

CREATE PROCEDURE sp_obtener_usuario_por_username(
    IN p_username VARCHAR(50)
)
BEGIN
    SELECT id, username, password_hash, rol
    FROM usuarios
    WHERE username = p_username
    LIMIT 1;
END //

CREATE PROCEDURE sp_obtener_usuarios()
BEGIN
    SELECT id, username, rol
    FROM usuarios
    ORDER BY id ASC;
END //

CREATE PROCEDURE sp_obtener_usuario_por_id(
    IN p_id INT
)
BEGIN
    SELECT id, username, rol
    FROM usuarios
    WHERE id = p_id
    LIMIT 1;
END //

CREATE PROCEDURE sp_actualizar_usuario(
    IN p_id INT,
    IN p_username VARCHAR(50),
    IN p_rol ENUM('Administrador', 'RRHH')
)
BEGIN
    UPDATE usuarios
    SET username = p_username,
        rol = p_rol
    WHERE id = p_id;
END //

CREATE PROCEDURE sp_actualizar_password_usuario(
    IN p_id INT,
    IN p_password_hash VARCHAR(255)
)
BEGIN
    UPDATE usuarios
    SET password_hash = p_password_hash
    WHERE id = p_id;
END //

CREATE PROCEDURE sp_eliminar_usuario(
    IN p_id INT
)
BEGIN
    DELETE FROM usuarios
    WHERE id = p_id;
END //

-- ==========================================
-- TRIGGERS
-- ==========================================

CREATE TRIGGER tr_despido_colaborador
AFTER UPDATE ON colaboradores
FOR EACH ROW
BEGIN
    IF NEW.estado = 'Inactivo' AND OLD.estado = 'Activo' THEN
        INSERT INTO bitacora_bajas (id_colaborador, fecha_baja)
        VALUES (OLD.id, NOW());
    END IF;
END //

CREATE FUNCTION fn_calcular_horas_extra(
    salario DECIMAL(10,2),
    horas INT,
    divisor INT
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE salario_periodo DECIMAL(10,2);
    DECLARE salario_hora DECIMAL(10,2);

    SET salario_periodo = salario / divisor;
    SET salario_hora = salario_periodo / 30 / 8;

    RETURN ROUND((salario_hora * 1.5) * horas, 2);
END //

CREATE FUNCTION fn_calcular_descuento_ausencia(
    salario DECIMAL(10,2),
    dias INT,
    divisor INT
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE salario_periodo DECIMAL(10,2);
    DECLARE salario_diario DECIMAL(10,2);

    SET salario_periodo = salario / divisor;
    SET salario_diario = salario_periodo / 30;

    RETURN ROUND(salario_diario * dias, 2);
END //

DROP PROCEDURE IF EXISTS sp_generar_nomina //

CREATE PROCEDURE sp_generar_nomina(
    IN p_fecha DATE,
    IN p_tipo ENUM('Semanal', 'Quincenal', 'Mensual'),
    IN p_aplica_isr TINYINT(1),
    IN p_aplica_irtra TINYINT(1),
    IN p_aplica_intecap TINYINT(1),
    IN p_mes_anio VARCHAR(7)
)
BEGIN
    DECLARE divisor INT;
    DECLARE bono_proporcional DECIMAL(10,2);

    IF p_tipo = 'Mensual' THEN
        SET divisor = 1;
        SET bono_proporcional = 250.00;
    ELSEIF p_tipo = 'Quincenal' THEN
        SET divisor = 2;
        SET bono_proporcional = 125.00;
    ELSE
        SET divisor = 4;
        SET bono_proporcional = 62.50;
    END IF;

    INSERT INTO planillas (
        fecha_pago,
        tipo_nomina,
        aplica_isr,
        aplica_irtra,
        aplica_intecap
    )
    VALUES (
        p_fecha,
        p_tipo,
        p_aplica_isr,
        p_aplica_irtra,
        p_aplica_intecap
    );

    SET @last_id = LAST_INSERT_ID();

    INSERT INTO detalle_planilla (
        id_planilla,
        id_colaborador,
        salario_devengado,
        horas_extras_monto,
        bonificacion_incentivo,
        descuento_igss,
        descuento_isr,
        aporte_irtra,
        aporte_intecap,
        otras_deducciones,
        salario_neto
    )
    SELECT
        @last_id,
        c.id,

        ROUND(c.salario_base / divisor, 2) AS salario_devengado,

        fn_calcular_horas_extra(
            c.salario_base,
            COALESCE(p.horas_extras, 0),
            divisor
        ) AS horas_extras_monto,

        bono_proporcional,

        fn_calcular_igss(
            (
                (c.salario_base / divisor)
                + fn_calcular_horas_extra(c.salario_base, COALESCE(p.horas_extras, 0), divisor)
                - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(p.dias_ausencia, 0), divisor)
            )
        ) AS descuento_igss,

        CASE
            WHEN p_aplica_isr = 1 THEN fn_calcular_isr(
                (
                    (c.salario_base / divisor)
                    + fn_calcular_horas_extra(c.salario_base, COALESCE(p.horas_extras, 0), divisor)
                    - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(p.dias_ausencia, 0), divisor)
                )
            )
            ELSE 0.00
        END AS descuento_isr,

        CASE
            WHEN p_aplica_irtra = 1 THEN fn_calcular_irtra(c.salario_base / divisor)
            ELSE 0.00
        END AS aporte_irtra,

        CASE
            WHEN p_aplica_intecap = 1 THEN fn_calcular_intecap(c.salario_base / divisor)
            ELSE 0.00
        END AS aporte_intecap,

        fn_calcular_descuento_ausencia(
            c.salario_base,
            COALESCE(p.dias_ausencia, 0),
            divisor
        ) AS otras_deducciones,

        ROUND(
            (
                (c.salario_base / divisor)
                + fn_calcular_horas_extra(c.salario_base, COALESCE(p.horas_extras, 0), divisor)
                + bono_proporcional
                - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(p.dias_ausencia, 0), divisor)
            )
            - fn_calcular_igss(
                (
                    (c.salario_base / divisor)
                    + fn_calcular_horas_extra(c.salario_base, COALESCE(p.horas_extras, 0), divisor)
                    - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(p.dias_ausencia, 0), divisor)
                )
            )
            - CASE
                WHEN p_aplica_isr = 1 THEN fn_calcular_isr(
                    (
                        (c.salario_base / divisor)
                        + fn_calcular_horas_extra(c.salario_base, COALESCE(p.horas_extras, 0), divisor)
                        - fn_calcular_descuento_ausencia(c.salario_base, COALESCE(p.dias_ausencia, 0), divisor)
                    )
                )
                ELSE 0.00
              END,
            2
        ) AS salario_neto

    FROM colaboradores c
    LEFT JOIN productividad p
        ON p.id_colaborador = c.id
       AND p.mes_anio = p_mes_anio
    WHERE c.estado = 'Activo';
END //

CREATE PROCEDURE sp_inicializar_saldo_vacaciones(
    IN p_id_colaborador INT
)
BEGIN
    INSERT IGNORE INTO vacaciones_saldos (
        id_colaborador,
        dias_ganados,
        dias_usados,
        dias_disponibles
    )
    VALUES (
        p_id_colaborador,
        0,
        0,
        0
    );
END //

CREATE PROCEDURE sp_actualizar_saldo_vacaciones(
    IN p_id_colaborador INT,
    IN p_fecha_corte DATE
)
BEGIN
    DECLARE v_fecha_ingreso DATE;
    DECLARE v_dias_ganados DECIMAL(10,2);
    DECLARE v_dias_usados DECIMAL(10,2);

    CALL sp_inicializar_saldo_vacaciones(p_id_colaborador);

    SELECT fecha_ingreso
    INTO v_fecha_ingreso
    FROM colaboradores
    WHERE id = p_id_colaborador
    LIMIT 1;

    SET v_dias_ganados = fn_calcular_dias_vacaciones_ganados(v_fecha_ingreso, p_fecha_corte);

    SELECT COALESCE(SUM(dias), 0)
    INTO v_dias_usados
    FROM vacaciones_movimientos
    WHERE id_colaborador = p_id_colaborador
      AND tipo_movimiento = 'USO';

    UPDATE vacaciones_saldos
    SET dias_ganados = v_dias_ganados,
        dias_usados = v_dias_usados,
        dias_disponibles = ROUND(v_dias_ganados - v_dias_usados, 2),
        fecha_actualizacion = NOW()
    WHERE id_colaborador = p_id_colaborador;
END //

CREATE PROCEDURE sp_obtener_saldo_vacaciones(
    IN p_id_colaborador INT,
    IN p_fecha_corte DATE
)
BEGIN
    CALL sp_actualizar_saldo_vacaciones(p_id_colaborador, p_fecha_corte);

    SELECT
        vs.id,
        c.id AS id_colaborador,
        c.nombre,
        vs.dias_ganados,
        vs.dias_usados,
        vs.dias_disponibles,
        vs.fecha_actualizacion
    FROM vacaciones_saldos vs
    INNER JOIN colaboradores c ON vs.id_colaborador = c.id
    WHERE vs.id_colaborador = p_id_colaborador;
END //

CREATE PROCEDURE sp_obtener_todos_los_saldos_vacaciones(
    IN p_fecha_corte DATE
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_id_colaborador INT;
    DECLARE cur CURSOR FOR
        SELECT id FROM colaboradores;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur;

    read_loop: LOOP
        FETCH cur INTO v_id_colaborador;
        IF done THEN
            LEAVE read_loop;
        END IF;

        CALL sp_actualizar_saldo_vacaciones(v_id_colaborador, p_fecha_corte);
    END LOOP;

    CLOSE cur;

    SELECT
        vs.id,
        c.id AS id_colaborador,
        c.nombre,
        vs.dias_ganados,
        vs.dias_usados,
        vs.dias_disponibles,
        vs.fecha_actualizacion
    FROM vacaciones_saldos vs
    INNER JOIN colaboradores c ON vs.id_colaborador = c.id
    ORDER BY c.nombre ASC;
END //

CREATE PROCEDURE sp_registrar_uso_vacaciones(
    IN p_id_colaborador INT,
    IN p_dias DECIMAL(10,2),
    IN p_fecha_movimiento DATE,
    IN p_observacion VARCHAR(255)
)
BEGIN
    DECLARE v_disponibles DECIMAL(10,2);

    CALL sp_actualizar_saldo_vacaciones(p_id_colaborador, p_fecha_movimiento);

    SELECT dias_disponibles
    INTO v_disponibles
    FROM vacaciones_saldos
    WHERE id_colaborador = p_id_colaborador;

    IF p_dias <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Los días a descontar deben ser mayores a cero';
    END IF;

    IF p_dias > v_disponibles THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El colaborador no tiene suficientes días de vacaciones disponibles';
    END IF;

    INSERT INTO vacaciones_movimientos (
        id_colaborador,
        tipo_movimiento,
        dias,
        fecha_movimiento,
        observacion
    )
    VALUES (
        p_id_colaborador,
        'USO',
        p_dias,
        p_fecha_movimiento,
        p_observacion
    );

    CALL sp_actualizar_saldo_vacaciones(p_id_colaborador, p_fecha_movimiento);
END //

CREATE PROCEDURE sp_registrar_ajuste_vacaciones(
    IN p_id_colaborador INT,
    IN p_dias DECIMAL(10,2),
    IN p_fecha_movimiento DATE,
    IN p_observacion VARCHAR(255)
)
BEGIN
    INSERT INTO vacaciones_movimientos (
        id_colaborador,
        tipo_movimiento,
        dias,
        fecha_movimiento,
        observacion
    )
    VALUES (
        p_id_colaborador,
        'AJUSTE',
        p_dias,
        p_fecha_movimiento,
        p_observacion
    );

    UPDATE vacaciones_saldos
    SET dias_ganados = dias_ganados + p_dias,
        dias_disponibles = dias_disponibles + p_dias,
        fecha_actualizacion = NOW()
    WHERE id_colaborador = p_id_colaborador;
END //

CREATE PROCEDURE sp_obtener_movimientos_vacaciones()
BEGIN
    SELECT
        vm.id,
        c.id AS id_colaborador,
        c.nombre,
        vm.tipo_movimiento,
        vm.dias,
        vm.fecha_movimiento,
        vm.observacion
    FROM vacaciones_movimientos vm
    INNER JOIN colaboradores c ON vm.id_colaborador = c.id
    ORDER BY vm.fecha_movimiento DESC, c.nombre ASC;
END //

DROP PROCEDURE IF EXISTS sp_registrar_permiso //

CREATE PROCEDURE sp_registrar_permiso(
    IN p_id_colaborador INT,
    IN p_tipo_permiso ENUM('Con goce', 'Sin goce'),
    IN p_fecha_inicio DATE,
    IN p_fecha_fin DATE,
    IN p_motivo VARCHAR(255)
)
BEGIN
    DECLARE v_afecta_salario TINYINT(1);
    DECLARE v_dias DECIMAL(10,2);

    IF p_fecha_fin < p_fecha_inicio THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La fecha fin no puede ser menor a la fecha inicio';
    END IF;

    SET v_dias = DATEDIFF(p_fecha_fin, p_fecha_inicio) + 1;

    IF v_dias <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Los días calculados del permiso deben ser mayores a cero';
    END IF;

    IF p_tipo_permiso = 'Sin goce' THEN
        SET v_afecta_salario = 1;
    ELSE
        SET v_afecta_salario = 0;
    END IF;

    INSERT INTO permisos (
        id_colaborador,
        tipo_permiso,
        fecha_inicio,
        fecha_fin,
        dias,
        motivo,
        afecta_salario
    )
    VALUES (
        p_id_colaborador,
        p_tipo_permiso,
        p_fecha_inicio,
        p_fecha_fin,
        v_dias,
        p_motivo,
        v_afecta_salario
    );
END //

CREATE PROCEDURE sp_obtener_permisos()
BEGIN
    SELECT
        p.id,
        c.id AS id_colaborador,
        c.nombre,
        p.tipo_permiso,
        p.fecha_inicio,
        p.fecha_fin,
        p.dias,
        p.motivo,
        p.afecta_salario
    FROM permisos p
    INNER JOIN colaboradores c ON p.id_colaborador = c.id
    ORDER BY p.fecha_inicio DESC, c.nombre ASC;
END //

