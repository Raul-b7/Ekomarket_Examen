package com.ecomarket.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
		"ecomarket.inicializar-datos=false",
		"jwt.secret=clave-de-prueba-solo-para-tests-1234567890" })
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
