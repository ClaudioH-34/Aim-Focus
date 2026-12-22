import "./EnunciadoQuestao.css";

const REGEX_PALAVRA_CHAVE =
  /([^A-Za-zÀ-ÿ]|^)(INCORRET[OA]S?|ERRAD[OA]S?|EXCETO|NÃO|FALS[OA]S?|CORRET[OA]S?|VERDADEIR[OA]S?)(?=[^A-Za-zÀ-ÿ]|$)/g;

const REGEX_NEGATIVO = /^(INCORRET|ERRAD|EXCETO|NÃO|FALS)/;
const REGEX_VF = /^\(\s*\)\s+(.+)$/;
const REGEX_ITEM = /^((?:IV|IX|V?I{1,3}|[1-9]\d?)\s*[.)-]|[-•])\s+(.+)$/;
const REGEX_FORMULA = /^[A-Za-z][A-Za-z₀-₉ₙ]*\s*=\s*[^.?!]{2,60}$/;
const REGEX_COMANDO =
  /^(Está|Estão|Assinale|Marque|A sequência|De acordo|Em relação|Considerando|Com base|Qual |Quantos |Quantas |Em quanto |A interpretação|Escolha )/i;

function renderizarDestaques(texto) {
  const partes = [];
  let ultimoIndice = 0;

  for (const match of texto.matchAll(REGEX_PALAVRA_CHAVE)) {
    const prefixo = match[1];
    const palavra = match[2];
    const inicioPalavra = match.index + prefixo.length;

    if (inicioPalavra > ultimoIndice) {
      partes.push(texto.slice(ultimoIndice, inicioPalavra));
    }

    const classe = REGEX_NEGATIVO.test(palavra)
      ? "enunciado-negativo"
      : "enunciado-destaque";

    partes.push(
      <strong key={inicioPalavra} className={classe}>
        {palavra}
      </strong>
    );

    ultimoIndice = inicioPalavra + palavra.length;
  }

  if (ultimoIndice < texto.length) {
    partes.push(texto.slice(ultimoIndice));
  }

  return partes;
}

function classificarLinha(linha) {
  const limpa = linha.trim();

  if (REGEX_VF.test(limpa)) {
    return { tipo: "vf", conteudo: limpa.match(REGEX_VF)[1] };
  }

  if (REGEX_ITEM.test(limpa)) {
    const match = limpa.match(REGEX_ITEM);
    return { tipo: "item", marcador: match[1], conteudo: match[2] };
  }

  if (limpa.includes(" | ")) {
    return { tipo: "dados", conteudo: limpa };
  }

  if (REGEX_FORMULA.test(limpa)) {
    return { tipo: "formula", conteudo: limpa };
  }

  if (
    limpa.length > 25 &&
    ((limpa.startsWith('"') && limpa.endsWith('"')) ||
      (limpa.startsWith("“") && limpa.endsWith("”")))
  ) {
    return { tipo: "citacao", conteudo: limpa };
  }

  return { tipo: "paragrafo", conteudo: limpa };
}

function agruparBlocos(texto) {
  const linhas = texto.split(/\r?\n/);
  const blocos = [];

  for (const linha of linhas) {
    if (!linha.trim()) {
      continue;
    }

    const info = classificarLinha(linha);
    const anterior = blocos[blocos.length - 1];

    if (
      (info.tipo === "item" || info.tipo === "vf" || info.tipo === "dados") &&
      anterior?.tipo === info.tipo
    ) {
      anterior.itens.push(info);
    } else if (info.tipo === "item" || info.tipo === "vf" || info.tipo === "dados") {
      blocos.push({ tipo: info.tipo, itens: [info] });
    } else {
      blocos.push(info);
    }
  }

  return blocos;
}

function EnunciadoQuestao({ texto }) {
  if (!texto) {
    return null;
  }

  const blocos = agruparBlocos(texto);

  if (blocos.length === 1 && blocos[0].tipo === "paragrafo") {
    return (
      <div className="enunciado">
        <p className="enunciado-paragrafo enunciado-unico">
          {renderizarDestaques(blocos[0].conteudo)}
        </p>
      </div>
    );
  }

  return (
    <div className="enunciado">
      {blocos.map((bloco, index) => {
        const ehUltimo = index === blocos.length - 1;

        if (bloco.tipo === "vf") {
          return (
            <ul key={index} className="enunciado-lista">
              {bloco.itens.map((item, i) => (
                <li key={i} className="enunciado-item">
                  <span className="enunciado-vf" aria-hidden="true">
                    ( )
                  </span>
                  <span>{renderizarDestaques(item.conteudo)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (bloco.tipo === "item") {
          return (
            <ul key={index} className="enunciado-lista">
              {bloco.itens.map((item, i) => (
                <li key={i} className="enunciado-item">
                  <span className="enunciado-marcador">{item.marcador}</span>
                  <span>{renderizarDestaques(item.conteudo)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (bloco.tipo === "dados") {
          return (
            <div key={index} className="enunciado-dados">
              {bloco.itens.map((item, i) => (
                <div key={i} className="enunciado-dados-linha">
                  {item.conteudo}
                </div>
              ))}
            </div>
          );
        }

        if (bloco.tipo === "formula") {
          return (
            <div key={index} className="enunciado-formula">
              {bloco.conteudo}
            </div>
          );
        }

        if (bloco.tipo === "citacao") {
          return (
            <blockquote key={index} className="enunciado-citacao">
              {bloco.conteudo}
            </blockquote>
          );
        }

        const ehComando =
          ehUltimo &&
          (bloco.conteudo.endsWith(":") ||
            bloco.conteudo.endsWith("?") ||
            REGEX_COMANDO.test(bloco.conteudo));

        return (
          <p
            key={index}
            className={
              ehComando
                ? "enunciado-paragrafo enunciado-comando"
                : "enunciado-paragrafo"
            }
          >
            {renderizarDestaques(bloco.conteudo)}
          </p>
        );
      })}
    </div>
  );
}

export default EnunciadoQuestao;
