function Disclaimer() {
  return (
    <section aria-labelledby="disclaimer-title" className="custom-scrollbar mx-auto min-h-0 w-full max-w-3xl flex-1 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed sm:p-6">
      <h2 id="disclaimer-title" className="mb-4 text-xl font-bold text-secondary sm:text-2xl">
        Disclaimer &amp; Attribution
      </h2>

      <div className="space-y-4 text-muted">
        <section>
          <h3 className="mb-1 font-semibold text-secondary">
            Unofficial fan project
          </h3>

          <p>
            ChakaDex is an independent, unofficial, non-commercial fan
            project created for educational and entertainment purposes.
            It is not affiliated with, endorsed by, sponsored by or
            officially associated with the Pokémon rights holders.
          </p>
        </section>

        <section>
          <h3 className="mb-1 font-semibold text-secondary">
            Intellectual property
          </h3>

          <p>
            Pokémon and all related names, characters, designs, artwork,
            sprites and trademarks belong to their respective rights
            holders, including Nintendo, Creatures Inc., GAME FREAK inc.
            and The Pokémon Company. ChakaDex does not claim ownership
            of any third-party intellectual property.
          </p>
        </section>

        <section>
          <h3 className="mb-1 font-semibold text-secondary">
            Data and asset attribution
          </h3>

          <p>
            Pokémon data and official artwork are retrieved through{' '}
            <a
              href="https://pokeapi.co/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-text underline"
            >
              PokéAPI
            </a>
            . Sprites are provided through the{' '}
            <a
              href="https://github.com/PokeAPI/sprites"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-text underline"
            >
              PokéAPI sprites repository
            </a>
            . Attribution does not imply permission or a licence to use
            Pokémon intellectual property.
          </p>
        </section>

        <section>
          <h3 className="mb-1 font-semibold text-secondary">
            Intellectual property concerns
          </h3>

          <p>
            Rights holders may report intellectual property concerns or
            request content removal through the{' '}
            <a
              href="https://github.com/Chakablaster/ChakaDex/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-text underline"
            >
              ChakaDex GitHub Issues page
            </a>
            . This is a public channel; please do not include
            confidential or personal information.
          </p>
        </section>
      </div>
    </section>
  )
}

export default Disclaimer