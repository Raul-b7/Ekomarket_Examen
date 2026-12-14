package com.ecomarket.backend.exception;

public class StockInsuficienteException extends ConflictoException {

    public StockInsuficienteException(String producto, int disponible, int solicitado) {
        super("Stock insuficiente para '" + producto + "': disponible " + disponible + ", solicitado " + solicitado);
    }
}
