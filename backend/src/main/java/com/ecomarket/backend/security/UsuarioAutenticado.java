package com.ecomarket.backend.security;

import com.ecomarket.backend.model.Rol;

public record UsuarioAutenticado(String id, String email, String nombre, Rol rol) {
}
