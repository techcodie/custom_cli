#!/usr/bin/env node

const { Command } = require('commander');
const axios = require('axios');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');
const os = require('os');

// ─── OOP: Base class for API calls ───────────────────────
class ApiClient {
    async get(url: string): Promise<any> {
        const { data } = await axios.get(url);
        return data;
    }
}

// ─── OOP: GitHub API service ─────────────────────────────
class GitHubService extends ApiClient {
    async fetchUser(username: string) {
        const data = await this.get(`https://api.github.com/users/${encodeURIComponent(username)}`);
        return {
            login: data.login,
            name: data.name ?? 'N/A',
            bio: data.bio ?? 'N/A',
            public_repos: data.public_repos,
            followers: data.followers,
            following: data.following,
            html_url: data.html_url,
        };
    }
}

// ─── OOP: Quote API service ─────────────────────────────
class QuoteService extends ApiClient {
    async fetchQuote() {
        const data = await this.get('https://dummyjson.com/quotes/random');
        return { quote: data.quote, author: data.author };
    }
}

// ─── OOP: Joke API service ──────────────────────────────
class JokeService extends ApiClient {
    async fetchJoke() {
        const data = await this.get('https://official-joke-api.appspot.com/random_joke');
        return { setup: data.setup, punchline: data.punchline };
    }
}

// ─── OOP: Weather API service ───────────────────────────
class WeatherService extends ApiClient {
    async fetchWeather(city: string) {
        const data = await this.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
        const c = data.current_condition[0];
        const a = data.nearest_area[0];
        return {
            city: a.areaName[0].value,
            country: a.country[0].value,
            temp: `${c.temp_C}°C / ${c.temp_F}°F`,
            desc: c.weatherDesc[0].value,
            humidity: c.humidity,
            wind: `${c.windspeedKmph} km/h`,
        };
    }
}

// ─── OOP: Math operations class ─────────────────────────
class MathOps {
    add(a: number, b: number): number { return a + b; }
    subtract(a: number, b: number): number { return a - b; }
    multiply(a: number, b: number): number { return a * b; }
    divide(a: number, b: number): number | null {
        if (b === 0) return null;
        return a / b;
    }
}

// ─── OOP: Password generator class ─────────────────────
class PasswordGenerator {
    private chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

    generate(length: number): string {
        let password = '';
        for (let i = 0; i < length; i++) {
            password += this.chars.charAt(Math.floor(Math.random() * this.chars.length));
        }
        return password;
    }
}

// ─── Create service objects ─────────────────────────────
const github = new GitHubService();
const quoteService = new QuoteService();
const jokeService = new JokeService();
const weatherService = new WeatherService();
const math = new MathOps();
const passGen = new PasswordGenerator();

// ─── CLI Setup ──────────────────────────────────────────
const program = new Command();
program.version('1.0.0', '-v, --version', 'Output the current version');

// 1. greet
program
    .command('greet [name]')
    .description('Greet a user by name')
    .action((name: string) => {
        console.log(chalk.green(`Hello, ${name || 'user'}! Welcome to DevKit CLI!`));
    });

// 2. add
program
    .command('add <num1> <num2>')
    .description('Add two numbers')
    .action((num1: string, num2: string) => {
        const a = parseFloat(num1), b = parseFloat(num2);
        if (isNaN(a) || isNaN(b)) return console.log(chalk.red('Both arguments must be numbers.'));
        console.log(chalk.yellow(`The sum is ${math.add(a, b)}`));
    });

// 3. subtract
program
    .command('subtract <num1> <num2>')
    .description('Subtract the second number from the first')
    .action((num1: string, num2: string) => {
        const a = parseFloat(num1), b = parseFloat(num2);
        if (isNaN(a) || isNaN(b)) return console.log(chalk.red('Both arguments must be numbers.'));
        console.log(chalk.yellow(`The difference is ${math.subtract(a, b)}`));
    });

// 4. multiply
program
    .command('multiply <num1> <num2>')
    .description('Multiply two numbers')
    .action((num1: string, num2: string) => {
        const a = parseFloat(num1), b = parseFloat(num2);
        if (isNaN(a) || isNaN(b)) return console.log(chalk.red('Both arguments must be numbers.'));
        console.log(chalk.yellow(`The product is ${math.multiply(a, b)}`));
    });

// 5. divide
program
    .command('divide <num1> <num2>')
    .description('Divide the first number by the second')
    .action((num1: string, num2: string) => {
        const a = parseFloat(num1), b = parseFloat(num2);
        if (isNaN(a) || isNaN(b)) return console.log(chalk.red('Both arguments must be numbers.'));
        const result = math.divide(a, b);
        if (result === null) return console.log(chalk.red('Division by zero is not allowed.'));
        console.log(chalk.yellow(`The quotient is ${result}`));
    });

// 6. joke
program
    .command('joke')
    .description('Fetch a random joke from the internet')
    .action(async () => {
        try {
            const joke = await jokeService.fetchJoke();
            console.log(chalk.magenta(`${joke.setup}`));
            console.log(chalk.cyan(`   ${joke.punchline}`));
        } catch (err) {
            console.log(chalk.red('Could not fetch a joke. Check your internet.'));
        }
    });

// 7. github
program
    .command('github <username>')
    .description('Fetch GitHub user info')
    .action(async (username: string) => {
        try {
            const user = await github.fetchUser(username);
            console.log(chalk.green(`\nGitHub User: ${user.login}`));
            console.log(`   Name        : ${user.name}`);
            console.log(`   Bio         : ${user.bio}`);
            console.log(`   Public Repos: ${user.public_repos}`);
            console.log(`   Followers   : ${user.followers}`);
            console.log(`   Following   : ${user.following}`);
            console.log(chalk.cyan(`   Profile     : ${user.html_url}\n`));
        } catch (err) {
            console.log(chalk.red(`GitHub user "${username}" not found.`));
        }
    });

// 8. quote
program
    .command('quote')
    .description('Fetch a random inspirational quote')
    .action(async () => {
        try {
            const q = await quoteService.fetchQuote();
            console.log(chalk.cyan(`\n"${q.quote}"`));
            console.log(chalk.gray(`           — ${q.author}\n`));
        } catch (err) {
            console.log(chalk.red('Could not fetch a quote. Check your internet.'));
        }
    });

// 9. weather
program
    .command('weather <city>')
    .description('Fetch current weather for a city')
    .action(async (city: string) => {
        try {
            const w = await weatherService.fetchWeather(city);
            console.log(chalk.green(`\nWeather in ${w.city}, ${w.country}`));
            console.log(`   Condition   : ${w.desc}`);
            console.log(`   Temperature : ${w.temp}`);
            console.log(`   Humidity    : ${w.humidity}%`);
            console.log(chalk.cyan(`   Wind        : ${w.wind}\n`));
        } catch (err) {
            console.log(chalk.red('Could not fetch weather. Check your internet or city name.'));
        }
    });

// 10. coinflip
program
    .command('coinflip')
    .description('Flip a coin — heads or tails?')
    .action(() => {
        const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
        console.log(chalk.yellow(`The coin landed on: ${chalk.bold(result)}`));
    });

// 11. roll
program
    .command('roll [sides]')
    .description('Roll a dice with [sides] faces (default: 6)')
    .action((sides: string) => {
        const n = parseInt(sides) || 6;
        if (n < 2) return console.log(chalk.red('Dice must have at least 2 sides.'));
        const roll = Math.floor(Math.random() * n) + 1;
        console.log(chalk.yellow(`You rolled a ${chalk.bold(String(roll))} (d${n})`));
    });

// 12. fileinfo
program
    .command('fileinfo <filename>')
    .description('Show basic info about a file (size, path, extension)')
    .action((filename: string) => {
        const fullPath = path.resolve(filename);
        if (!fs.existsSync(fullPath)) return console.log(chalk.red(`File not found: ${fullPath}`));
        const stats = fs.statSync(fullPath);
        console.log(chalk.green(`\nFile Info: ${path.basename(fullPath)}`));
        console.log(`   Full Path : ${fullPath}`);
        console.log(`   Extension : ${path.extname(fullPath) || 'none'}`);
        console.log(`   Size      : ${stats.size} bytes`);
        console.log(`   Modified  : ${stats.mtime.toLocaleString()}\n`);
    });

// 13. password
program
    .command('password [length]')
    .description('Generate a random secure password (default: 16 chars)')
    .action((length: string) => {
        const len = parseInt(length) || 16;
        if (len < 4 || len > 128) return console.log(chalk.red('Length must be between 4 and 128.'));
        const password = passGen.generate(len);
        console.log(chalk.green(`Generated password: `) + chalk.bold.yellow(password));
    });

// 14. sysinfo
program
    .command('sysinfo')
    .description('Show basic system information')
    .action(() => {
        console.log(chalk.green(`\nSystem Info`));
        console.log(`   Platform  : ${os.platform()} (${os.arch()})`);
        console.log(`   OS        : ${os.type()} ${os.release()}`);
        console.log(`   CPU       : ${os.cpus()[0]?.model || 'Unknown'}`);
        console.log(`   Cores     : ${os.cpus().length}`);
        console.log(`   Memory    : ${(os.totalmem() / 1073741824).toFixed(2)} GB`);
        console.log(`   Uptime    : ${(os.uptime() / 3600).toFixed(1)} hours`);
        console.log(`   Node      : ${process.version}\n`);
    });

program.parse();
