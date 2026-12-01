<?php
/** MF.04.RT.3 R1: prototipo de firma de datos principales, exclusivamente lectura. */
class Sincronizacion_mfModel
{
    private ?PDO $pdo = null;

    private function conexion(): PDO
    {
        if ($this->pdo === null) {
            $this->pdo = (new Conexion())->conect();
        }
        return $this->pdo;
    }

    public function sesionVigente(int $usuarioId, string $token): bool
    {
        $stmt = $this->conexion()->prepare('SELECT session_token, estatus FROM usuarios WHERE id_usuario = ?');
        $stmt->execute([$usuarioId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return is_array($row) && (int)$row['estatus'] === 1
            && is_string($row['session_token']) && $row['session_token'] !== ''
            && hash_equals($row['session_token'], $token);
    }

    public function firmaPrincipal(): array
    {
        // Mismo criterio de pertenencia MF que listarPaginado(): subtipo.tipo_operacion_id = 11.
        // Todos los estatus, sin filtro ni paginacion: altas, bajas y cambios de pertenencia.
        // Sin GROUP_CONCAT, COUNT adicional, ni consultas por cada fila.
        $sql = 'SELECT o.id_operacion, o.numero_operacion, o.tipo_operacion_id,
                       o.subtipo_operacion_id, st.nombre AS subtipo, st.puerto_arribo_default_id,
                       p.nombre AS puerto, o.etd, o.eta, o.numero_bl, o.ubicacion_actual,
                       o.descripcion_mercancia, o.notas, o.isf, o.cita_puerto, o.peso_total,
                       o.cliente_id, c.nombre AS cliente, o.estatus_id, e.nombre AS estatus,
                       e.color_hex, o.transportista_id, tr.nombre AS transportista, o.broker_id
                FROM operaciones o
                INNER JOIN subtipos_operacion st ON st.id_subtipo = o.subtipo_operacion_id
                LEFT JOIN puertos p ON p.id_puerto = st.puerto_arribo_default_id
                LEFT JOIN clientes c ON c.id_cliente = o.cliente_id
                LEFT JOIN estatus e ON e.id_estatus = o.estatus_id
                LEFT JOIN transportistas tr ON tr.id_transportista = o.transportista_id
                WHERE st.tipo_operacion_id = 11
                ORDER BY o.id_operacion ASC';
        $inicio = hrtime(true);
        $stmt = $this->conexion()->query($sql);
        $consultaMs = (hrtime(true) - $inicio) / 1000000;
        $inicioHash = hrtime(true);
        $ctx = hash_init('sha256');
        hash_update($ctx, "pn-mf-rt3-r1-core\n");
        $n = 0;
        while (($row = $stmt->fetch(PDO::FETCH_NUM)) !== false) {
            // PDO puede devolver numeros como strings o enteros; normalizacion estable.
            // Mantener NULL distinto de cadena vacia y preservar separadores dentro del texto.
            $row = array_map(static fn($v) => $v === null ? null : (string)$v, $row);
            $encoded = json_encode($row, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
            hash_update($ctx, strlen($encoded) . ':' . $encoded . "\n");
            ++$n;
        }
        $stmt->closeCursor();
        return [
            'firma' => hash_final($ctx),
            'operaciones' => $n,
            'consulta_ms' => round($consultaMs, 3),
            'hash_ms' => round((hrtime(true) - $inicioHash) / 1000000, 3),
        ];
    }
}
