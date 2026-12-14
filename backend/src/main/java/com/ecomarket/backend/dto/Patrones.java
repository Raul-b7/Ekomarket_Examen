package com.ecomarket.backend.dto;

public final class Patrones {

    public static final String SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$";
    public static final String SLUG_MENSAJE = "El slug solo admite minúsculas, números y guiones (ej: miel-organica-500g)";

    private Patrones() {
    }
}
