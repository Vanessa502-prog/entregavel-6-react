import { useEffect, useState } from "react";

function App() {
  const [busca, setBusca] = useState("pikachu");
  const [pokemon, setPokemon] = useState(null);
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error" | "not_found"
  const [mensagemErro, setMensagemErro] = useState("");

  async function buscarPokemon(termo) {
    const query = termo.trim().toLowerCase();
    if (!query) {
      setStatus("not_found");
      setMensagemErro("Digite o nome ou número de um Pokémon para buscar.");
      setPokemon(null);
      return;
    }

    setStatus("loading");
    setMensagemErro("");

    try {
      const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);

      if (resposta.status === 404) {
        setPokemon(null);
        setStatus("not_found");
        setMensagemErro(`Nenhum Pokémon encontrado para "${termo.trim()}".`);
        return;
      }

      if (!resposta.ok) {
        throw new Error(`Erro HTTP: ${resposta.status}`);
      }

      const dados = await resposta.json();
      setPokemon(dados);
      setStatus("success");
    } catch (erro) {
      setPokemon(null);
      setStatus("error");
      setMensagemErro(
        erro.message || "Falha na conexão ao consultar a API pública."
      );
    }
  }

  // Parte 1: chamada inicial com async/await dentro de useEffect
  useEffect(() => {
    let ativo = true;

    async function carregarInicial() {
      setStatus("loading");
      setMensagemErro("");

      try {
        const resposta = await fetch("https://pokeapi.co/api/v2/pokemon/pikachu");
        if (!resposta.ok) {
          throw new Error(`Erro HTTP: ${resposta.status}`);
        }
        const dados = await resposta.json();
        if (ativo) {
          setPokemon(dados);
          setStatus("success");
        }
      } catch (erro) {
        if (ativo) {
          setStatus("error");
          setMensagemErro(erro.message || "Erro ao carregar dados iniciais.");
        }
      }
    }

    carregarInicial();

    return () => {
      ativo = false;
    };
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    buscarPokemon(busca);
  }

  function handleLimpar() {
    setBusca("");
    setPokemon(null);
    setMensagemErro("");
    setStatus("not_found");
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-xl mx-auto space-y-6">
        <header className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">
            Entregável 6 — Buscador de API Pública
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Consultando dados da PokeAPI com estados de Loading, Error, Não Encontrado e Sucesso.
          </p>
        </header>

        {/* Formulário de busca */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            placeholder="Ex: ditto, charmander, 25 ou xyz999..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium cursor-pointer"
          >
            Buscar
          </button>
          <button
            type="button"
            onClick={handleLimpar}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm font-medium cursor-pointer"
          >
            Limpar
          </button>
        </form>

        {/* Estado: Loading */}
        {status === "loading" && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-3 text-gray-700">
            <span className="inline-block w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Carregando dados da API...</span>
          </div>
        )}

        {/* Estado: Não Encontrado (404) */}
        {status === "not_found" && (
          <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-300 space-y-3">
            <h2 className="text-base font-semibold text-yellow-900">
              Não encontrado
            </h2>
            <p className="text-sm text-yellow-800">
              {mensagemErro || "Nenhum item encontrado para a busca informada."}
            </p>
            <button
              type="button"
              onClick={handleLimpar}
              className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 text-sm font-medium cursor-pointer"
            >
              Limpar
            </button>
          </div>
        )}

        {/* Estado: Error */}
        {status === "error" && (
          <div className="bg-red-50 p-6 rounded-lg border border-red-300 space-y-2">
            <h2 className="text-base font-semibold text-red-900">
              Erro na requisição
            </h2>
            <p className="text-sm text-red-800">{mensagemErro}</p>
          </div>
        )}

        {/* Estado: Success */}
        {status === "success" && pokemon && (
          <article className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col sm:flex-row items-center gap-6">
            {pokemon.sprites?.front_default && (
              <img
                src={pokemon.sprites.front_default}
                alt={pokemon.name}
                className="w-28 h-28 object-contain bg-gray-50 rounded-lg border border-gray-200 p-2"
              />
            )}

            <div className="space-y-2 text-center sm:text-left">
              <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                #{pokemon.id}
              </span>
              <h2 className="text-2xl font-bold capitalize text-gray-900">
                {pokemon.name}
              </h2>
              <p className="text-sm text-gray-600">
                <strong>Altura:</strong> {pokemon.height} | <strong>Peso:</strong>{" "}
                {pokemon.weight}
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
                {pokemon.types?.map((t) => (
                  <span
                    key={t.type.name}
                    className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize"
                  >
                    {t.type.name}
                  </span>
                ))}
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

export default App;