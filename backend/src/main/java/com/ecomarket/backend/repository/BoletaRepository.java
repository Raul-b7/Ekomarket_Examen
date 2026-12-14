package com.ecomarket.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.ecomarket.backend.model.Boleta;

public interface BoletaRepository extends MongoRepository<Boleta, String> {

    List<Boleta> findByUsuarioIdOrderByFechaDesc(String usuarioId);

    Optional<Boleta> findTopByOrderByNumeroDesc();
}
