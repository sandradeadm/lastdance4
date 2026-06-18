const repo = require("../repositories/alumnos.repository.js");
const pool = require('../dbDatos.js');

async function obtenerEstadisticas() {
  return await repo.obtenerEstadisticas();
}

async function obtenerAlumnos(anio, division) {
  return await repo.obtenerAlumnosAnioDivision(anio, division);
}

async function buscarAlumnoPorDni(dni) {
  const result = await repo.buscarAlumnoPorDni(dni);
  if (result.length === 0) {
    error: "alumno no encontrado";
  }
  return result;
}

async function buscarAlumnoAvanzado(termino) {
  return await repo.buscarAlumnoAvanzado(termino);
}

async function crearAlumnoyTutor(data) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const id_alumno = await repo.crearAlumno(client, data);
    
    const tutorExistente = await repo.encontrarTutor(data.tutor_dni);
    if (tutorExistente > 0) {
      const id_tutor = tutorExistente[0].id_tutor;
      await repo.vincularAlumnoTutor(client, id_alumno, id_tutor);
    } else {
      const id_tutor = await repo.crearTutor(client, data);
      await repo.vincularAlumnoTutor(client, id_alumno, id_tutor);
    }
    await client.query("COMMIT");
    return { message: "Alumno y tutor insertados con éxito" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function actualizarAlumnoyTutor(data) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await repo.actualizarAlumno(client, data);
    await repo.actualizarTutor(client, data);
    await client.query("COMMIT");
    return { message: "Alumno y tutor actualizados con éxito" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  obtenerEstadisticas,
  obtenerAlumnos,
  buscarAlumnoPorDni,
  buscarAlumnoAvanzado,
  crearAlumnoyTutor,
  actualizarAlumnoyTutor,
};