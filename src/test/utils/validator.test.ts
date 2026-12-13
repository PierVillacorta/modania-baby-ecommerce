import { isValidEmail, isValidPassword } from "../../utils/Validators";

describe("Validators.isValidEmail", () => {
  it.each([
    "alumno@duoc.cl",
    "je.villacorta@duocuc.cl",
    "docente@profesor.duoc.cl",
    "cliente@gmail.com",
    "ventas@modania.com",
    "admin@admin.com",
  ])("acepta el dominio permitido: %s", (email) =>
    expect(isValidEmail(email)).toBe(true),
  );

  it.each([
    "user@hotmail.com",
    "user@yahoo.es",
    "user@notgmail.com",
    "user@duoc.cl.evil.com",
    "",
    "   ",
  ])("rechaza correos no permitidos o vacíos: '%s'", (email) =>
    expect(isValidEmail(email)).toBe(false),
  );

  it("no distingue mayúsculas y elimina espacios al inicio o final", () => {
    expect(isValidEmail("  JE.VILLACORTA@DUOCUC.CL  ")).toBe(true);
    expect(isValidEmail("\tVentas@Modania.Com\n")).toBe(true);
  });
});

describe("Validators.isValidPassword", () => {
  it.each([
    ["abcd", true],
    ["123456", true],
    ["abcdefghij", true],
    ["abc", false],
    ["", false],
    ["abcdefghijk", false],
  ])("valida longitud de contraseña '%s' -> %s", (password, esperado) =>
    expect(isValidPassword(password)).toBe(esperado),
  );
});